# Go

Follow the [coding standards](coding-standards.md) and the repository's package and file names. Use `gofmt` on changed Go files and run the project's checks. Prefer short package names and mixed-case identifiers such as `sign_in.go`, `DecodeSignIn`, `sessionID`, and `HTTPClient`; export only what callers need.

Check returned errors where they occur. Distinguish absence, cancellation, and operational failure, and let the transport map each to a safe response.

Pass `r.Context()` from the handler to the Action and on to I/O. Use `db.QueryRowContext(ctx, query, email)` or `http.NewRequestWithContext(ctx, method, url, body)` rather than starting the operation with a new background context. Defer cancel when deriving a deadline, and close response bodies or result sets when you own them.

## Best practices

- Prefer a synchronous function when the caller can use the result directly. If a function starts a goroutine, make its exit condition clear. For example, a worker sending results on a channel needs a way to stop if the caller cancels and no longer reads from it. See [goroutine lifetimes](https://go.dev/wiki/CodeReviewComments#goroutine-lifetimes).
- Return concrete types by default. When a caller needs an interface, define it in the consuming package with just the methods that caller uses. See [Go's interface guidance](https://go.dev/wiki/CodeReviewComments#interfaces).
- Use `%w` when callers should be able to inspect the underlying error with `errors.Is` or `errors.As`. If the database is private to a package, translate `sql.ErrNoRows` into the package's own not-found error so callers can keep using it if the storage changes. See [when to wrap errors](https://go.dev/blog/go1.13-errors#whether-to-wrap).

## Values, pointers, and allocations

Prefer a value (`T`) for an ID, a count, a string, or a small struct that callers can copy. Passing a `string` copies its descriptor, not its bytes. Choose a pointer (`*T`) when the caller needs one of these behaviors:

- A method changes the original struct, or several callers must refer to the same instance. For example, `func (c *Counter) Reset()` resets the caller's counter; a value receiver would reset a copy.
- The type must not be copied after first use. If a struct contains a `sync.Mutex`, pass it by pointer and use pointer receivers even for methods that only read its state. See [Go's receiver guidance](https://go.dev/wiki/CodeReviewComments#receiver-type).
- `nil` has a meaning distinct from the zero value. A `Limit *int` field can distinguish “use the default” from an explicit `0`. For JSON decoded into a fresh struct, an omitted field and an explicit `null` both leave the pointer nil. The [sign-in decoder](#decode-and-verify-at-the-request-boundary) uses pointers while checking input, then returns plain strings once it knows the fields are present.

Prefer `[]T` for a collection of values. For example, if `LineItem` contains only an integer quantity and price, `[]LineItem` stores them together with no pointers for the garbage collector to scan in the elements. Passing the slice copies only its descriptor: `items[i].Quantity = 2` updates the shared elements. If a function appends items, return the resulting slice so the caller gets the new length and any new backing array. Use `[]*T` when entries need separate identity or can be nil; it adds a pointer per entry but does not itself allocate each object.

Taking an address does not automatically allocate on the heap. The compiler uses escape analysis to decide where a value can live. If copying a large struct is a suspected bottleneck, benchmark the actual caller before switching to pointers. From the package directory, run `go test -run '^$' -bench . -benchmem` and compare `ns/op`, `B/op`, and `allocs/op`. If allocations increase unexpectedly, `go build -gcflags='-m=2' .` shows what escapes and why. Heap allocation rate and the live pointers the collector must trace matter more than the number of `*` symbols in the source. See the [Go GC guide](https://go.dev/doc/gc-guide).

## Decode and verify at the request boundary

In the [backend split](backend.md), a DTO describes fields. A decoder and verifier read the body and enforce the request contract. Bound the body before decoding, for example with `http.MaxBytesReader` in a `net/http` adapter. Preserve read errors so the adapter can recognize an oversized body. Decide unknown-field handling from the existing contract. The verifier does not check credentials or decide who may act.

```go
package requests

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"strings"
)

type SignInRequest struct {
	Email    string
	Password string
}

func DecodeSignIn(body io.Reader) (SignInRequest, error) {
	var wire struct {
		Email    *string `json:"email"`
		Password *string `json:"password"`
	}
	decoder := json.NewDecoder(body)

	if err := decoder.Decode(&wire); err != nil {
		return SignInRequest{}, fmt.Errorf("decode sign-in JSON: %w", err)
	}

	err := decoder.Decode(new(json.RawMessage))
	if err == nil {
		return SignInRequest{}, errors.New("expected one sign-in object")
	}
	if err != io.EOF {
		return SignInRequest{}, fmt.Errorf("finish reading sign-in JSON: %w", err)
	}

	if wire.Email == nil || wire.Password == nil ||
		strings.TrimSpace(*wire.Email) == "" || *wire.Password == "" {
		return SignInRequest{}, errors.New("email and password are required")
	}

	return SignInRequest{Email: *wire.Email, Password: *wire.Password}, nil
}
```

Use nullable wire fields so a final `null` on a repeated key clears the earlier value instead of leaving it in place. Reject missing and null fields before constructing the verified DTO, and leave password whitespace unchanged. This verifier takes `O(b)` time and up to `O(b)` memory for a body of `b` bytes within the configured cap. It reads the request body and makes no database or outbound network calls.
