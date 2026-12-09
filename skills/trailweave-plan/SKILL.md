---
name: trailweave-plan
description: Use when approved feature scope needs smaller PRDs, independently verifiable tickets, or a ticket breakdown to publish to a project tracker.
---

# Trailweave Plan

Turn approved scope into work the user can review and publish. Work in the project. Read the approved feature PRD, its linked decisions, existing tickets, and the [project board reference](references/project-board.md). An unchanged approved legacy `artifacts/work/<topic>/foundation.md` also counts as scope. Take material new decisions back to `trailweave-discuss`.

Trailweave Plan owns the ticket breakdown and publication, including when Superpowers is available. Keep each ticket focused on approved behavior, acceptance, and dependencies. Executor writes the [implementation plan](../trailweave-executor/references/implementation-plan.md) for each authorized ticket against its starting revision, using Superpowers `writing-plans` techniques when available.

## Draft the breakdown

1. Reuse the feature domain. If a legacy handoff uses a folder name that is not a lowercase, hyphenated slug, choose a compatible slug for new files (for example, `user-accounts` for `user_accounts`) and link to the original scope in place. For a substantial feature, draft small PRDs under `artifacts/work/<feature_domain>/prds/<feature>-<slice>.md` for slices that need their own scope, design decisions, or acceptance criteria. Each links to the feature PRD and covers only what's specific to the slice. Go straight to a ticket if a small PRD would repeat that ticket.
2. Make each ticket verifiable on its own once its blockers are complete. Prefer a narrow piece of working behavior that crosses the layers it needs. For a wide migration that can't land in vertical slices, plan compatible stages: add the new form, migrate callers, then remove the old form.
3. Assign each new ticket its code, title, and Markdown path using [ticket naming](references/project-board.md#ticket-naming). List only dependencies that must be finished before work can start. Identify each blocker by its exact recorded ID, including blockers in other feature domains. Resolve missing references and dependency cycles before proposing publication.

For each draft ticket, show its ID, title, Markdown path, approved source PRD or scope, behavior or deliverable, acceptance checks, and blockers. Show the small PRDs and their proposed paths. Name where the tickets will be published: local Markdown and, when configured, the specific tracker project. Include any [board compatibility update](references/project-board.md#files-and-first-setup) needed for the new format. Ask the user to approve the drafts, destination, and any board update before doing any publication. Feature PRD approval alone does not approve tickets.

## Publish the approved set

Publish one set at a time per project. In every Git project, agree on one control checkout and acquire the [coordinator lock](references/project-board.md#coordinator-lock) before the first read of project records for publication. Do this even on first publication and when Executor is not installed. Read and write project records in that checkout and hold the lock through the last write or snapshot refresh. If an active run holds the lock, wait for it to release or defer publication. Projects without Git publish without the Git lock.

Before writing, re-read the approved scope, board index if present, and draft paths and IDs. Recheck the established project prefix and repeat the ticket number collision check. Reuse existing records only when they match the same approved work. If the scope changed, a record belongs to different work, or the current prefix requires different codes for new tickets, show the corrected drafts and obtain approval again before writing.

Then follow the [board compatibility check](references/project-board.md#files-and-first-setup) for the proposed merged index and apply any approved upgrade before publishing tickets.

1. Write the reviewed small PRDs as **Approved**. Write each ticket at its approved Markdown path with its approved title as the heading. Use the fields from the draft and link to the small PRD if there is one, otherwise to the approved feature scope. Link relevant decisions. Keep status in the board's chosen source.
2. For a configured tracker, publish the approved tickets blockers first with their approved titles. Use native blocker links when available, or write the dependency in the issue body. Include the exact Trailweave ID in the issue body so a later session can find the issue. Record its URL in the local ticket. Use the project's configured tracker tools and permissions. If a blocker in this set has not published successfully, defer publication of its dependents.
3. Create `artifacts/work/board.html` by copying [the bundled template](templates/board.html) verbatim if the project board is absent. Append only new, successfully published tickets to `artifacts/work/board.json` with their approved IDs, titles, and paths. Initialize them as **Backlog** in the chosen status source. Preserve existing entries and their order, and use their existing status from the chosen source. Check the merged index against the reference and ensure every blocker ID resolves before replacing the index by atomic rename from a same-directory temporary file. Return ticket paths, tracker links, and anything still unpublished. Tell the user how to open the project board.

Use the existing board's status source. In local mode, `board.json` owns status even if a ticket also links to a tracker issue. Use tracker mode for a new board only when the project has chosen the tracker as the status source and has a mapping for the board's states. In that mode, [refresh the JSON snapshot](references/project-board.md#tracker-snapshots) from the tracker after publication. Moving an existing board to a different source needs its own agreement.

Before handing off or yielding, [mirror the saved PRDs, tickets, and board artifacts to SiYuan](references/siyuan-artifacts.md). Copy their actual saved state.

On a retry, reconcile the approved IDs against the Markdown files, board, and tracker before creating anything. Preserve any progress. If a tracker write's outcome is unknown, reconcile it by ID. If you cannot confirm whether the issue exists, stop publication of that ticket and its dependents and report the uncertainty. Re-read the board before replacing its index. If a tracker refresh fails or the merge is invalid, preserve the last valid snapshot and report what still needs attention.

Publication does not authorize implementation. The board's role handoff is in the [project board reference](references/project-board.md#publication-and-status-ownership).
