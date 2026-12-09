# TypeScript

Follow the [coding standards](coding-standards.md) and keep the project's type-checking, formatter, and module conventions. Use names such as `sign-in-request.ts`, `parseSignIn`, and `SignInInput` where they match the repository. Use the project's component casing for `.tsx` files.

Treat unverified JSON and other external data as `unknown`. Parse it with the feature's existing runtime schema or a narrow check; let the result narrow to the input type. A cast, non-null assertion, or `any` doesn't verify data. Use unions for real alternatives (for example, success and validation failure), and model missing and nullable fields as different cases if the contract does.

```ts
type SignInInput = {
  email: string;
  password: string;
};

function hasOwnCredentials(
  value: object,
): value is { email: unknown; password: unknown } {
  return Object.hasOwn(value, "email") && Object.hasOwn(value, "password");
}

function parseSignIn(value: unknown): SignInInput | undefined {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return undefined;
  }

  if (!hasOwnCredentials(value)) {
    return undefined;
  }

  const { email, password } = value;
  if (typeof email !== "string" || typeof password !== "string") {
    return undefined;
  }

  if (email.trim() === "" || password === "") {
    return undefined;
  }

  return { email, password };
}
```

This example checks an already-decoded value. Only own properties count as input fields, and validating them doesn't prove the credentials are valid. The shape checks are constant, apart from inspecting and possibly allocating a trimmed copy of the email (`O(e)` time and at most `O(e)` extra memory for email length `e`). It makes no I/O calls. In a [backend request verifier](backend.md), enforce the HTTP body limit and use the parser's result as plain Action input. In the [frontend](frontend.md), use form validation for feedback and still handle server validation errors.

## Best practices

- Give mutually exclusive states a discriminated union, such as `{ status: "ready"; data: T } | { status: "failed"; error: Error }`. Where a consumer must handle every case, check the remaining value against `never` so adding a state causes a type error there. See [exhaustiveness checking](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#exhaustiveness-checking).
- Check explicitly for `null` or `undefined` when absence matters. If zero is a valid count or `""` is a valid label, `if (value)` discards a valid result. See [truthiness narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#truthiness-narrowing).
- Represent lookups that can miss. A `Map<string, User>` returns `User | undefined` from `.get(id)`; handle the missing user before accessing its fields. For an object keyed by ID, `Partial<Record<string, User>>` also makes absence explicit. Use `Record<Role, User>` when `Role` is a finite set and every role must have an entry.
- Accept `readonly Invoice[]` when a function only reads invoices. This catches an accidental `invoices.sort()` that would reorder the caller's array. The restriction applies to the array through that parameter; the invoice objects can still have mutable fields.
- On TypeScript 4.9 or later, use `satisfies` to check a configuration literal while keeping its inferred type. For `type Status = "draft" | "paid"`, `{ draft: "Draft", paid: "Paid" } satisfies Record<Status, string>` checks that both labels exist and catches a misspelled key.
- Let TypeScript infer straightforward locals such as `const count = invoices.length`. Give a public function an explicit return type when callers depend on it: `findInvoice(id: string): Promise<Invoice | undefined>` tells callers to handle a missing invoice and lets the compiler check the implementation against that promise.
- Await a promise, return it to the caller, or handle rejection where background work starts. Writing `void sendEvent()` signals that the caller won't wait; a rejection still needs a handler. See [typescript-eslint on floating promises](https://typescript-eslint.io/rules/no-floating-promises/).
- Test runtime validators with values that challenge their claims. For `parseSignIn` above, verify that `null`, an object with inherited credentials, and a numeric email each produce `undefined`. For a valid input with password `" secret "`, check that the returned password retains both spaces. A type predicate alone cannot establish any of those behaviors.
