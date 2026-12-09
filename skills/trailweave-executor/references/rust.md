# Rust

Follow the [coding standards](coding-standards.md) and the crate's Rust edition, minimum supported Rust version, formatter, and lint settings.

## Best practices

### Ownership and resource lifetimes

- Borrow data when a function only inspects it. A parser can take `&str` from either a string literal or a caller's `String`. Likewise, `fn total(items: &[LineItem])` accepts a slice of a vector or array without copying its elements. When a constructor needs to store a `String`, take it by value so the caller can move it without a clone. See [ownership at API boundaries](https://rust-lang.github.io/api-guidelines/flexibility.html#c-caller-control).
- Keep a mutex guard only as long as the protected operation needs it. For example, take a snapshot of job status inside a short block, then send the status after leaving that block. Dropping the [guard](https://doc.rust-lang.org/std/sync/struct.MutexGuard.html) releases the lock, so other workers can proceed during slow I/O. In async code, end the scope of a standard mutex guard before `.await`.

### Errors and domain types

- Return `Result` for recoverable failures such as malformed input. Use `expect` in tests or when an invariant guarantees success; its message should explain why the operation should succeed. See [the Rust Book on choosing between `Result` and panic](https://doc.rust-lang.org/book/ch09-03-to-panic-or-not-to-panic.html).
- Use [`Option<T>`](https://doc.rust-lang.org/std/option/) when absence is a valid outcome. If the operation can also fail, preserve both distinctions: a lookup returning `Result<Option<User>, DbError>` gives `Ok(Some(user))` for a match, `Ok(None)` for no match, and `Err(error)` for a failed query. A caller can propagate the query error with `?` before handling the missing user.
- Model mutually exclusive states with an enum. In `enum JobState { Queued, Running, Failed(JobError) }`, only a failed job carries an error. Where each state needs its own behavior, name every variant in the [`match`](https://doc.rust-lang.org/book/ch06-02-match.html). Adding `Cancelled` will then flag each incomplete match; a catch-all `_` arm would hide it.
- Use a newtype when mixing up two values of the same underlying type would be a bug. `struct UserId(u64)` and `struct OrderId(u64)` let the compiler reject an order ID passed to a function expecting a user ID. Type aliases for `u64` would accept either. See the [Rust API Guidelines on newtypes](https://rust-lang.github.io/api-guidelines/type-safety.html#c-newtype).

For example, this parser borrows the request field, returns a distinct ID on success, and leaves the caller to decide how to report invalid input:

```rust
use std::num::ParseIntError;

struct UserId(u64);

fn parse_user_id(raw: &str) -> Result<UserId, ParseIntError> {
    raw.parse::<u64>().map(UserId)
}
```

### Safety and verification

- Prefer a safe API. When an `unsafe` operation is necessary, put a `// SAFETY:` comment at the block explaining how this code satisfies the operation's requirements. For example, if a call reads through a raw pointer, identify the owner that keeps the data alive and how the code establishes the readable range. Document caller obligations under `# Safety` on public `unsafe` functions. See [the Rust Book on unsafe Rust](https://doc.rust-lang.org/book/ch20-01-unsafe-rust.html).
- Test domain rules the types do not enforce. The parser above rejects malformed text but accepts `"0"` because zero fits in `u64`. If user IDs must be positive, enforce that at construction (for example with [`NonZeroU64`](https://doc.rust-lang.org/std/num/type.NonZeroU64.html)) and test `"0"`, `"1"`, and malformed input. Run the crate's configured formatting, Clippy, and test commands with the same features and targets it uses in CI.
