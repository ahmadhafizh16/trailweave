# Backend

Default to a **modular monolith** for a new backend: deploy one application, divide it into modules by business capability, and use Porto's request flow inside each module. A Porto Container is such a module. In an existing backend, follow its architecture and role names; adopting this default is not a reason to migrate existing code.

## Porto layers in a small project

- The [Containers layer](https://porto.zalt.me/docs/Layers/Containers%20Layer) holds features and business logic. A Container owns a cohesive feature's entry points, use cases, and data. Auth can be the only Container. If the design already has distinct features, give them sibling folders. A Section groups related Containers around a business boundary; don't add a Section around one feature just to create another level.
- The [Ship layer](https://porto.zalt.me/docs/Layers/Ship%20Layer) holds the shared plumbing: Containers Bay is for shared foundations, Bridge Deck for shared interfaces, Ship Ballast for integration adapters, and Engine Room for dependency wiring. These are roles, not four more required directories. A shared database pool or password-hashing adapter can live in Ship or the project's equivalent. Auth still owns which credentials to verify, who may act, how it issues sessions, and how it loads its data.
- The runtime and platform sit underneath the application layers, for example Bun and its deployment environment. See Porto's [Layers overview](https://porto.zalt.me/docs/Layers/Layers%20Overview). Framework, driver, and vendor types can stay at the edges instead of defining the business layer.

## Split the first endpoint by role

In a new feature, use `routes/`, `requests/`, `handler/`, and `actions/` from the first HTTP endpoint, even for a single route. A top-level router may mount the feature; put its route definitions in the feature's `routes/`, not in a flat `auth/routes.ts`. Add `tasks/`, storage, or output modules only when they have real code.

This Bun, Elysia, and TypeScript slice keeps the approved Auth roles:

```text
api/auth/
  routes/auth-routes.ts
  requests/sign-in-request.ts
  handler/sign-in-handler.ts
  actions/sign-in.ts
  tasks/issue-session.ts
  store/session-store.ts
api/ship/                 (only if shared by the app)
  db.ts                   (shared connection setup, not Auth queries)
```

Porto's [Components overview](https://porto.zalt.me/docs/Components/Components%20Overview) and [request lifecycle](https://porto.zalt.me/docs/Basics/Components%20Interaction) distinguish Routes, optional middleware, Requests, Controllers, Actions, Tasks, data access, and output. In this layout:

| Step | Auth responsibility |
| --- | --- |
| Route and optional middleware | `routes/auth-routes.ts` registers the HTTP method and path and wires the verifier and handler. Middleware can validate a token or session for a protected route and establish the caller's identity. Sign-in need not require an existing token. |
| Request verifier | `requests/sign-in-request.ts` parses and validates external input. An Elysia route can attach the verifier's schema. In Go, the DTO describes fields; a decoder and validator enforce them. The Action receives a plain DTO. If the wire shape differs, an inbound data transformer maps the validated fields into that DTO. |
| Handler | `handler/sign-in-handler.ts` calls the Action with the input and, when relevant, the authenticated principal. It maps the result and expected errors to the [HTTP contract](rest.md). Use an outbound Porto Transformer or View when the response mapping is reused or substantial. |
| Action | `actions/sign-in.ts` owns signing in. It looks up the account, verifies the credentials using Auth's rules, checks whether the account may sign in, and calls `issueSession`. For protected operations, check permissions and resource ownership in the use case, even if middleware has authenticated the caller. |
| Task and data | `tasks/issue-session.ts` applies one session issuance rule, such as choosing expiry and persisting the session via `store/session-store.ts`. Feature repositories, data models, and feature-specific external queries belong to the feature; return plain values to callers. Keep framework and driver setup out of those rules. |

For registration, add the route in `routes/auth-routes.ts` and put its verifier, handler, and Action in the same role folders. When sign-in and registration issue sessions under the same policy, both Actions call `issueSession`; neither calls the other Action or moves the rule into a shared `services/` directory. A Task owns one operation. A Sub-Action can name a meaningful sequence for reuse or clarity: if the use cases already require session issuance followed by an audit write, `startAuditedSession` could compose those two Tasks in order. Don't add that sequence or another folder just to satisfy the pattern.

## Keep dependencies one-way

Routes wire verifiers and handlers. Handlers depend on the Action's public input and result; Actions call Tasks and use narrow consumer-owned interfaces for effects. A feature can put an API, database, or event client behind an adapter that implements one of those interfaces, using shared connections or clients where appropriate. Wire implementations at the application entry point. Actions and Tasks don't import routes or concrete framework, ORM, client, or adapter types. Features don't import each other's internals. Plain functions and role folders are enough in Go or TypeScript; use names such as `RegisterUserAction` and `IssueSessionTask` when class suffixes are already idiomatic in the project.

Call the same Action when another entry point performs the same use case. For example, if a CLI already supports sign-in, its command parses its own input, calls Auth's `signIn`, and formats the result without importing Elysia or calling the HTTP handler. Test both entry points with invalid credentials and a disallowed account: neither should issue a session. Job handlers, scheduled runs, and event subscribers can use the same pattern. Validating a token or credentials establishes identity; authorization decides what that identity may do. Keep that decision with the protected operation.

## Cross a module boundary: Orders and Invoices

In TypeScript, expose the operations other modules may call through a thin `public.ts`, or use the project's existing package entry point. Export named operations and plain data types. Keep stores, ORM models, and internal Tasks private. Modules may share a database connection; each module owns access to its tables. Call its public operation instead of querying its tables from another module.

For example, Orders decides whether an order is confirmed and returns its confirmed purchase lines at the agreed prices. Invoices owns invoice issuance and saves its own snapshot of those lines. It needs one lookup, not an Orders repository. Define that dependency in Invoices; a function type is enough:

```ts
// invoices/actions/issue-invoice.ts (excerpt)
type GetConfirmedOrder = (orderId: string) => Promise<ConfirmedPurchase | null>;
```

`ConfirmedPurchase` describes the plain fields Invoices needs: order ID, customer ID, currency, and lines with description, quantity, and agreed unit price in minor units. `makeIssueInvoice(getConfirmedOrder: GetConfirmedOrder)` returns the Action `issueInvoice(orderId)`. The Action calls `await getConfirmedOrder(orderId)` and knows nothing about the Orders store or the transport.

```ts
// orders/public.ts: the implementation runs in this application.
export { getConfirmedOrder } from "./queries/get-confirmed-order";
```

```ts
// At application startup, supply the public lookup to the Invoices action.
import { getConfirmedOrder } from "./orders/public";
import { makeIssueInvoice } from "./invoices/public";

const issueInvoice = makeIssueInvoice(getConfirmedOrder);
```

If Orders later moves to a Rust service, keep `orders/public.ts` and replace its export with `export { getConfirmedOrder } from "./client/get-confirmed-order";`. The client makes the request, [validates the response](typescript.md), and maps it to the same plain purchase data. Rust owns confirmation and the order tables. The startup imports and the Invoices Action stay the same. Until extraction, call the local implementation directly.

Test the meaning of the lookup, not just its TypeScript signature. Both implementations must return the agreed purchase for a confirmed order and `null` only for a definitive “no confirmed order” result. A timeout, service failure, or invalid payload rejects the lookup; Invoices must neither issue an invoice nor report the order as missing. If purchases can change after confirmation, agree which version is billable; a remote lookup and a local invoice write do not share a transaction.

## Deploy the monolith first

Porto's [Monolith to microservices](https://porto.zalt.me/docs/Features/Monolithic%20to%20MicroServices) describes how a Section can become a separate deployment. Start with one deployable application and keep feature dependencies explicit and one-way. Use a small public contract for an in-process call or event; don't add a broker merely to make an in-process boundary look remote. Extract a Section only when independent scaling, ownership, reliability, or release cadence warrants the network and operational costs.
