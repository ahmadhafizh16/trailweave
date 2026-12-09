# JavaScript

Follow the [coding standards](coding-standards.md) and the project's module syntax, runtime targets, and formatter. Prefer names such as `loadArticlePage`, `nextCursor`, and `article-api.js` where they match local conventions. Don't convert modules or add tooling just to match an example.

Use `const` for bindings that won't be reassigned and `let` for bindings that will, such as `let nextCursor = firstCursor` when a pagination loop advances it. `const` doesn't freeze an object. Keep the binding in the smallest scope that needs it.

```js
export async function loadArticlePage(url, { signal } = {}) {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Article request failed (${response.status})`);
  }

  return response.json();
}
```

`fetch` can resolve with an HTTP error. Check the status before reading a success payload, pass through the caller's abort signal, and let network and JSON errors reach the caller. Validate the decoded value before relying on fields the caller can't trust. Keep URLs, headers, and response handling in the [feature API module](frontend.md), not in a component.

This wrapper issues one request for a page (excluding redirects). Parsing a response of `b` bytes takes `O(b)` time and `O(b)` memory. If the page already contains author data, don't fetch it again for each article.
