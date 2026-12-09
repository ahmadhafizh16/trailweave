# Trailweave project board

## Purpose

See what's waiting, what's underway, and what's verified across the whole project. Use one read-only Kanban board for all feature domains. The board shows approved implementation tickets. PRDs, open design questions, and draft tickets stay in their own records.

## Files and first setup

This reference and the [HTML template](../templates/board.html) are resources for [Trailweave Plan](../SKILL.md). Include both when packaging the skill. The paths below are outputs in the project using Trailweave.

| Path in a project using Trailweave | Purpose |
| --- | --- |
| `artifacts/work/board.html` | The project-wide board. |
| `artifacts/work/board.json` | The ticket index the board reads. |
| `artifacts/work/<feature_domain>/tickets/<ID>_<type>_<description_slug>.md` | The ticket brief, linked to its PRD or approved scope and its acceptance checks. |

On the first approved ticket publication, Plan copies its bundled `templates/board.html` verbatim and creates the index. Later publications update the index. Before proposing tickets in the new format, check the installed board using a temporary index with the existing and new tickets. Leave the live index untouched. If the board rejects the new format, include a compatibility update in the proposal: replace an unmodified older copy with the bundled template, or update the reader in a customized copy.

At publication, under the coordinator lock in Git projects, test the installed board reader (or the bundled template if absent) against a temporary copy of the proposed merged index. If it needs an upgrade, apply the approved update only if the reader still matches the copy reviewed in the proposal. Check that the updated reader accepts the merged index before publishing tickets. If a new or different update is needed, defer publication and obtain approval. Preserve the existing index and ticket files during the upgrade.

The template uses plain HTML, CSS, and browser JavaScript. From the project root, serve the work directory over local HTTP, for example with Python 3:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory artifacts/work
```

Open `http://127.0.0.1:8000/board.html`. Reloading reads the latest saved index. Opening the HTML directly from disk cannot load the index.

## Board layout and behavior

- Use the heading **Project board**, followed by the project name and a **Feature domain** filter that defaults to **All domains**.
- Show **Backlog**, **Ongoing**, and **Finished**, in that order, with counts for the current filter. Use three columns on a wide screen and stack them in the same order on a narrow one. Keep ticket order from the index within each column.
- Each card shows the ticket title as a link to its Markdown file, followed by the ID and feature domain. Add a **Tracker** link when the ticket has one. Show unresolved dependencies as **Blocked by** with links to the blocking tickets.
- Show **Awaiting verification** or **Changes requested** on an Ongoing card when applicable. Use text for these states and keep the links and filter keyboard-accessible with visible focus.
- Distinguish loading, an empty board or filter, and an index that could not be loaded. An empty project says **No tickets published yet**. An index error names `board.json` and tells the reader to check that the directory is being served and the index is valid.

## Ticket naming

Use one short project prefix across all feature domains. Use an established prefix in uppercase, or propose one with the drafts if none is established. The prefix starts with a letter and contains only uppercase ASCII letters and digits. For new tickets, start at `001` or continue after the highest number already assigned to that prefix. Pad to three digits when needed and continue from `999` to `1000`.

Check the board, ticket files, and configured tracker before allocating numbers. Include tickets already assigned a code but not yet indexed. Compare the prefix without regard to case and the suffix numerically for allocation: legacy `ins-20` reserves `INS-020`, so the next code is `INS-021` if nothing higher is assigned. Keep every recorded ID exact in references and reuse approved codes on retry.

| Field | Format | Example |
| --- | --- | --- |
| Stable `id` | `<PREFIX>-<number>` | `INS-001` |
| Title for Markdown, board, and tracker | `[<ID>] <type>: <description>` | `[INS-001] feat: add stock export` |
| Markdown filename | `<ID>_<type>_<description_slug>.md` | `INS-001_feat_add_stock_export.md` |

Use a lowercase Angular-style type such as `feat`, `fix`, `docs`, `refactor`, or `test`. Write a short imperative description. Form the filename slug from lowercase ASCII letters and digits with underscores between words, using the same code and type as the title.

For example, a feature in the lowercase, hyphenated domain `stock-management` uses these paths under `artifacts/work/stock-management/`:

| Document | Example |
| --- | --- |
| Feature PRD | `prds/stock-export.md` |
| Published ticket | `tickets/INS-001_feat_add_stock_export.md` |
| Executor's [build plan](../../trailweave-executor/references/implementation-plan.md) | `implementation/INS-001-plan.md` |
| Execution and review record | `implementation/INS-001.md` |

Use the exact recorded ID in both implementation filenames. For a legacy `ins-19` ticket, its record is `ins-19.md` and a new plan is `ins-19-plan.md`. Keep existing linked paths and references intact.

## Index format

- Set `schemaVersion` to `1`, `project` to the project name, and `source` to `local` or `tracker`. Keep `tickets` in publication order.
- Each ticket has a unique, stable `id`, a `title`, a `featureDomain`, a `path`, a `status`, and a `blockedBy` array. Use lowercase, hyphenated slugs for domain names. Resolve `path` relative to `board.json` as `<feature_domain>/tickets/<filename>`.
- The index accepts both the new ticket format and existing lowercase IDs and `<id>-<slug>.md` filenames. Keep legacy IDs, titles, paths, and dependencies as recorded. Every `blockedBy` ID must exactly match an `id` in the same index. A dependency clears when its ticket is `finished`.
- Use the statuses `backlog`, `ongoing`, and `finished`. An `ongoing` ticket can have a `verification` value of `awaiting-verification` or `changes-requested`. Omit that field in other states.
- Either source can include a ticket's `trackerUrl` as an absolute HTTP(S) URL. A tracker snapshot requires `refreshedAt` as an ISO 8601 timestamp of the last successful refresh.

Example:

```json
{
  "schemaVersion": 1,
  "project": "Inventory example",
  "source": "local",
  "tickets": [
    {
      "id": "ins-20",
      "title": "Add stock card",
      "featureDomain": "inventory-sales",
      "path": "inventory-sales/tickets/ins-20-add-stock-card.md",
      "status": "ongoing",
      "verification": "awaiting-verification",
      "blockedBy": []
    },
    {
      "id": "INS-021",
      "title": "[INS-021] feat: add stock export",
      "featureDomain": "stock",
      "path": "stock/tickets/INS-021_feat_add_stock_export.md",
      "status": "backlog",
      "blockedBy": ["ins-20"]
    }
  ]
}
```

## Publication and status ownership

**Plan** presents the exact draft tickets, dependencies, and publication destination for approval. After approval it writes the Markdown tickets, publishes to the configured tracker if there is one, and adds the tickets to the board in **Backlog**. Publication approval does not authorize implementation.

Executor and Verifier initiate the following transitions:

| Event | Owner | Board result |
| --- | --- | --- |
| Authorized work starts on an unblocked ticket | Executor | Move it to **Ongoing**. |
| Implementation is ready to check | Executor | Keep it **Ongoing** with **Awaiting verification**. |
| Acceptance checks fail | Verifier | Keep it **Ongoing** with **Changes requested** and record what failed on the ticket or in a linked verification note. |
| Acceptance checks pass but required integration has not succeeded | Verifier | Keep it **Ongoing** and record what is pending or unsuccessful. |
| Acceptance checks pass and any required integration succeeds | Verifier | Record the evidence and move it to **Finished**. |

In local mode, the index is the source of status. In tracker mode, the tracker is the source of status and the index is a snapshot refreshed after publication or a status update. The board reads the index in both modes and does not write changes.

In Git projects, Plan, Executor, and standalone Verifier write through the same [coordinator lock](#coordinator-lock). During an active Executor run, a worker or verifier returns results to its coordinator without writing status. The implementation record tracks claims and handoffs; it is not a source of status. The Trailweave Executor `coordination.md` reference covers claims, result validation, and recovery.

## Control checkout

Keep delivered application changes and durable project records on the project's default branch. In a Git project, the control checkout is the single authorized worktree on that branch. Ticket branches and temporary integration branches hold candidates and staged work.

1. Use the default branch named by the project, then the selected remote's recorded default if the project does not name one. For a repository with no commits or branch refs yet, use the initial branch already named by `HEAD`. Otherwise, when only one of `main` or `master` exists locally, use that branch. Ask if the default remains unresolved. The current checkout and commit counts do not determine it. When initializing Git for a new project with no chosen branch name, use `master`.
2. Find the default branch's checkout with `git worktree list --porcelain`. Use it for record writes. If the branch is available but not checked out, establish an authorized worktree without switching or disturbing the caller's checkout. If there is no safe, current default-branch checkout for writes, report what is needed before proceeding.
3. Check the caller's checkout if it is off the default branch, and any known former control checkout, for record or claim updates missing from the default checkout. Include committed, staged, unstaged, and untracked changes. An older worker snapshot alone does not indicate a split. For a coordinating stage, do this under the shared lock before writing or dispatching. If records are split, report the discrepancy and defer new work until an approved reconciliation under the shared lock. Let an active coordinator finish its handoff before moving authority. Reconcile record files and claims against the default branch and the configured status authority; preserve both sets of work and do not merge or reset the old branch to move the records.

Save required records and status transitions when they happen. When committing those records is authorized, group changes by publication, run handoff, or delivery and carry only the relevant files into the default branch's history. Report pending record commits. A verified candidate or an authorized staging landing does not establish that the change reached the default branch; default-branch integration and pushing still need their own authorization.

## Coordinator lock

In Git projects, use the single authorized [control checkout](#control-checkout) for publication, including the first one. Plan can use this procedure without installing Executor. Projects without Git publish without a Git lock.

1. Before reading project records for publication, run `git rev-parse --path-format=absolute --git-common-dir` from the control checkout. Acquire `handrail-coordinator.lock` in that directory with one atomic `mkdir`, without `-p`. Linked worktrees share the lock; separate clones do not. If writers cannot use one control checkout and lock, do not publish.
2. Record a fresh, unique lock owner/run ID for this acquisition and a liveness reference in the lock's `owner` file. If you cannot acquire the lock, wait or defer without reading for publication or writing. Do not remove another run's lock. A missing owner record does not make it available; for suspected abandonment, stop and use the authorized recovery procedure in Trailweave Executor's `coordination.md` if available.
3. Hold the lock through publication and any tracker refresh. Release only a lock you acquired whose recorded owner matches your run. Remove that `owner` file and use `rmdir` on the empty directory. Never delete a lock recursively.

## Tracker snapshots

Refresh status by stable Trailweave ID from the tracker. Use the last valid index as the publication list, retaining its entries and order and appending only newly published tickets. Reconcile every ID, looking up any issue omitted from a tracker list. Do not use the tracker response order or drop an issue from the snapshot. If any issue cannot be reconciled or the resulting full index is invalid, report the failure and preserve the last valid snapshot byte for byte, including `refreshedAt`.

## Acceptance checks for the first board

- First publication copies the shared template. Publishing tickets in a second feature domain keeps the same HTML and adds cards to the same board.
- A board with both ticket formats links to each exact Markdown path and resolves blockers across the two formats.
- Every card links to its ticket. Filtering by feature domain updates the visible cards and counts. A blocked card names its blocker until that ticket is Finished.
- An implemented ticket awaiting verification stays in Ongoing. It moves to Finished after acceptance checks pass, any required integration succeeds, and the index updates and the board reloads.
- The board remains readable on a narrow screen, works with the keyboard, and distinguishes an empty index from an unreadable one.
