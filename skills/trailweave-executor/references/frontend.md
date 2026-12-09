# Frontend

Keep screen code with the feature from the first screen. Follow established repository folders and naming for equivalent roles. Shared application routing can mount a feature without owning its screen composition or validation. Add folders only for code the feature uses.

## Auth in React

```text
web/auth/
  routes/auth-routes.tsx
  pages/sign-in-page.tsx
  components/sign-in-form.tsx
  hooks/use-sign-in.ts
  validation/sign-in-form-schema.ts
  api/auth-api.ts
```

| Role | What belongs there |
| --- | --- |
| `routes/` | Select the page for a route and pass any route parameters it needs. |
| `pages/` | Compose the feature screen. Keep page-level layout and state here when they aren't reused. |
| `components/` | Render the form and handle local interactions. Let inputs and submit controls expose their labels and feedback. |
| `hooks/` | Coordinate reusable stateful behavior, such as submitting valid input, tracking progress, and surfacing the result. Keep view-only state local. |
| `validation/` | Own feature form rules and field feedback. Keep the sign-in schema in `validation/sign-in-form-schema.ts`, not inline in the component or the API module. |
| `api/` | Own HTTP calls, payload names, and response and error handling. Keep endpoints and headers out of the form. Forward cancellation when supported. |

For registration, use the same feature's routes and add its page, form, and request under the existing roles. Put registration-only field rules in `validation/`; don't impose them on sign-in just to share a schema. Add a hook if there is reusable stateful behavior. Reuse a component or API function only where both call sites need the same behavior.

The sign-in route selects the page, which composes the form. On submit, `useSignIn` can run the feature's form schema, show field feedback if the input is invalid, and otherwise call the HTTP function in `auth-api.ts`. The server still verifies every request and the Action still enforces business rules. Test that invalid form input gives field feedback without an API call, and that an invalid direct API request is rejected without going through the form. Show pending and server error states; for data screens also handle empty results. Don't report a successful submission before the server confirms it.

See [Backend](backend.md) for the matching server roles and [REST](rest.md) for the wire contract.
