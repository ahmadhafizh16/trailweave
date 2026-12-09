# Coding standards

Start with the ticket and the project's instructions, adjacent code, and formatter, linter, and test commands. Follow established repository conventions and public contracts; use this guide where the project has no rule. Don't rename existing features, switch formatters, add configuration, or reformat unrelated files to match an example.

| When working on | Read |
| --- | --- |
| Go | [Go](go.md) |
| Rust | [Rust](rust.md) |
| TypeScript | [TypeScript](typescript.md) |
| JavaScript | [JavaScript](javascript.md) |
| PHP | [PHP](php.md) |
| Server use cases and adapters | [Backend](backend.md) |
| Screens, forms, and client state | [Frontend](frontend.md) |
| HTTP contracts and collection endpoints | [REST](rest.md) |

## Write for the next maintainer

- Use domain names and ordinary language idioms. Prefer direct control flow and keep local declarations near their first use. Comment on constraints or reasons that the code doesn't show.
- Brace guard clauses even when the language allows one-line bodies. Put the return on its own indented line. Separate distinct steps with blank lines; leave a blank line before the final return in a multi-step function. Keep related statements together and let the configured formatter handle indentation and wrapping.
- Apply DRY to behavior that must change together. For example, two Auth use cases that issue a session under the same rules should call one issuance task. Similar-looking rules with different reasons to change can stay separate.
- Use Clean Code and SOLID to clarify ownership and isolate effects, not to meet a quota of classes or interfaces. A small consumer-facing interface is useful at an I/O boundary; a plain function is enough for many steps. Add files and abstractions for work the ticket actually needs.

## Keep files manageable

Use the formatted line count for new or substantially expanded hand-written production files. Judge generated files, migrations, and table-driven tests separately. For a small fix in a large existing file, keep the change focused on the ticket.

| Formatted lines | Guidance |
| --- | --- |
| Up to 300 | Usually manageable when the file has one clear responsibility. |
| 301–500 | Check whether separate responsibilities make the file harder to follow or change. |
| Over 500 | Split at a clear responsibility boundary, or explain in one line in the handoff why the file is easier to maintain as a whole. |

At any size, ask whether a maintainer can find and change one behavior without understanding the whole file. A 450-line schema can pass that test; a 180-line handler that mixes validation, calculations, database writes, and response formatting can fail it.

## Assess the cost of every change

In the handoff, name what can grow, such as payload bytes or rows per page. State Big-O time and extra memory, including any materialized results that are significant. Count database, network, and other I/O round trips separately. If the work is constant or has no I/O, say so. Distinguish a constant number of calls from a constant amount of work on the server.

Check loops, ORM relations, and serialization for loads that run once per item. If N+1 is plausible, instrument the actual request through serialization and record counts at two different nonempty result sizes. Check the returned data as well as the count, including optional relations. Prefer a join, preload, or bulk lookup when it bounds the work without changing the result. See the [article query example](rest.md#check-a-collection-query).

Use a short cost note, for example: “For `n` summaries, mapping takes `O(n)` time and the materialized result uses `O(n)` memory. The list uses one database query at both tested page sizes and makes no outbound HTTP calls.” Record the actual command or trace and its results. Distinguish an estimate from a measurement, and identify checks you couldn't run.
