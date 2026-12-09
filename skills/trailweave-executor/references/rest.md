# REST

Use JSON by default for structured payloads. Send `Content-Type: application/json` for a JSON request or response, and use `Accept` to request a representation. Preserve existing resource paths, field names, error shapes, and versioning unless the approved change includes a contract change.

## Paths, methods, and errors

Use short plural resource paths such as `/articles` and `/articles/{articleId}`. Nest only where the parent relationship matters. Put resource identifiers in the path, filters, sort and pagination in the query string, and write fields in the body. Put protocol metadata such as `Authorization`, `Content-Type`, and `If-Match` in headers. Keep credentials out of URLs.

Follow [HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110.html):

| Method | Default behavior and success response |
| --- | --- |
| `GET` | Read a representation without a requested state change. GET is safe and idempotent. Don't use it to perform writes or rely on a GET body. Return `200` with the result. |
| `POST` | Submit processing or create under a collection. Don't assume a retry is safe. For a created resource, return `201` with its location in `Location` when available. |
| `PUT` | Replace the target with the supplied representation, or create at that URI if supported. The intended effect is idempotent. Return `201` on creation, otherwise `200` with a representation or `204` without one. |
| [`PATCH`](https://www.rfc-editor.org/rfc/rfc5789.html) | Apply a partial change using the API's documented patch semantics. Don't assume idempotence. Return `200` with a representation or `204` without one. |
| `DELETE` | Remove the target. The intended effect is idempotent even if a repeated request returns a different status. Use `204` for a completed deletion without a response body. |

Use `400` for malformed input; if the API distinguishes syntax from invalid fields, use `422` consistently for the latter. Use `413` for a body that exceeds the size limit and `415` for an unsupported content type. Use `401` with an appropriate `WWW-Authenticate` challenge when authentication is required or failed, `403` for a caller without permission, `404` for a missing or deliberately hidden resource, and `409` for a conflict with current state. A response with `204` has no body.

Use [Problem Details](https://www.rfc-editor.org/rfc/rfc9457.html) (`application/problem+json`) for errors in a new API. Use a stable problem `type`, a short `title`, and details that help the caller; if `status` is included it matches the HTTP status. Use a consistent extension for field errors when clients need it. Don't expose credentials, stack traces, or internal query errors.

## Bound collection loading

Set a default and a maximum page size, validate the query parameters, and paginate in storage. Use a stable order with a unique tie-breaker and limit how much related data a page can include. Select only fields the response needs. Include any count query in the query budget if the contract returns a total.

### Check a collection query

An article list that queries authors one article at a time can execute `1 + n` statements for `n` articles. When each article has at most one author and `authors.id` is unique, a single `LEFT JOIN` can load the page and keep articles with no author:

```sql
SELECT a.id, a.title, u.name AS author_name
FROM articles AS a
LEFT JOIN authors AS u ON u.id = a.author_id
WHERE a.id > :after_id
ORDER BY a.id
LIMIT :page_size;
```

Bind the cursor and capped page size. Map `author_name` to the existing response field and preserve `null` for a missing author. For a to-many relationship, page the parents first and bulk-load the children if a join would multiply rows before pagination. Bound the parent page and related load without silently dropping required data.

For the join example, run the list request through serialization at page sizes 1 and 3 with enough data for both to fill. Use the driver's query log or a statement counter scoped to each request. Assert one list query and no per-item author queries at either size. Check that article IDs and order are unchanged and that an article without an author still appears with a null author. If middleware logs fixed extra statements, count them separately and check that the total stays bounded too.

In the handoff, record both measured counts and the change in output behavior. With fixed-size projected fields, mapping `n` rows takes `O(n)` time and materializing the result takes `O(n)` memory. The statement count is `O(1)` for the join, not the database's execution time; inspect the query plan and indexes when that cost matters.
