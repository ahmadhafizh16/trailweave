# PHP

Follow the [coding standards](coding-standards.md), supported PHP version, and the project's formatter and namespace/autoload mapping. Keep the project's namespace root, class suffixes, and file names. `App\Articles\ArticlePageQuery`, `pageAfter`, and `$pageSize` are examples of idiomatic class, method, and variable names, not a new autoload scheme.

Prefer native parameter, return, and property types where the project supports them. Use `?string` for a nullable author name; don't turn a missing relation into an empty string. Use PHPDoc for useful detail that native types can't express, such as the row shape inside a returned `array`. Follow the project's `strict_types` convention; type declarations don't validate HTTP input.

```php
<?php

namespace App\Articles;

use InvalidArgumentException;

function requirePageLimit(string $rawLimit, int $maxLimit): int
{
    $limit = filter_var($rawLimit, FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 1, 'max_range' => $maxLimit],
    ]);

    if ($limit === false) {
        throw new InvalidArgumentException('Page limit is out of range.');
    }

    return $limit;
}
```

Here the request verifier supplies the default when the query key is absent and rejects non-string input before calling the helper. For a limit string of `b` bytes, allow `O(b)` time and up to `O(b)` temporary space for parsing. The result is one integer, with no I/O.

For an article list, load authors with the page in the repository query or preload them in bulk. When using PDO, bind inputs rather than interpolating SQL; bind integer limits as integers if the driver requires it. With an ORM, watch for lazy loads when the response serializer reads `author`. Measure the actual [query count and output](rest.md#check-a-collection-query) after serialization; on a bounded page, the number of statements should not grow with the number of articles.

## Best practices

- Compare a failure value strictly, as the limit check above does with `$limit === false`. For [`strpos()`](https://www.php.net/manual/en/function.strpos.php), position `0` is a match at the start of the string; `$position === false` means no match.
- Use [`array_key_exists()`](https://www.php.net/manual/en/function.array-key-exists.php) when a contract distinguishes an omitted key from a key set to `null`. In a partial update, omitting `nickname` can mean “keep it” while sending `"nickname": null` means “clear it.” `isset()` returns `false` in both cases.
- When decoding raw JSON on PHP 7.3 or later, pass `JSON_THROW_ON_ERROR` to [`json_decode()`](https://www.php.net/manual/en/function.json-decode.php) and handle `JsonException` at the input boundary. Valid JSON `null` decodes to `null`; malformed JSON throws. Validate the decoded value against the request contract. If the framework already decodes the body and reports parse errors, use its result.
