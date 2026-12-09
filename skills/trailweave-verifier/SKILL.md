---
name: trailweave-verifier
description: Use when independently reviewing a published Trailweave ticket with a recorded claim and exact candidate, or when asked to mark a human-reviewed Trailweave ticket done.
---

# Trailweave Verifier

Review the exact candidate independently of its implementation, or record the user's approval when they chose human review. Executor owns repairs and permanent tests. In skill review you may exercise additional cases with temporary checks in a separate checkout; leave the candidate and its tests intact.

Read the linked implementation plan when it exists for intended checks and review risks. Judge the actual candidate against the approved PRD, ticket, and repository standards. If Superpowers review or verification techniques are available, use them within the user's selected review path and save helper outputs in the [temporary Superpowers directory](../trailweave-executor/references/implementation-plan.md#keep-temporary-superpowers-files-in-the-working-checkout). A temporary report or a passing test run is evidence for that path; the Trailweave review binding and status rules below still apply.

## Start the review

1. For a delegated review, use the invocation registered by the active coordinator. Return the report to the coordinator without writing project records or status. For a named standalone ticket, use the authorized control checkout and [shared coordinator lock](../trailweave-executor/references/coordination.md#one-coordinator-per-project). If the lock is held, accept a delegated request from its owner or defer. Taking the lock does not transfer the claim or reset repair history.
2. Read the current authoritative state, published ticket, approved scope and linked decisions, and recorded handoff. Confirm the Ongoing ticket, current claim, and candidate. Apply [coordination and recovery](../trailweave-executor/references/coordination.md) to unresolved transitions. A missing, inaccessible, or superseded handoff cannot produce a verdict. If approved scope has materially changed, pause for a revised ticket and fresh authorization through Discuss.
3. For a standalone request, honor the applicable explicit or recorded review choice. If neither exists, ask **“Do you want to review this yourself, or have Trailweave Verifier review it?”** and wait. Record the choice under **Review**. In human mode, follow [human review](references/human-review.md). In skill mode, a request only to mark the ticket done can use an existing current pass; it does not start a review or replace a verdict.
4. For skill review, register a fresh invocation if you are the standalone lock owner. Review the whole delta from the recorded base, confirm acceptance evidence, and record findings using [the review reference](references/review.md). The result carries the ticket ID, claim owner/run ID, invocation ID, approved scope identity, and exact candidate identity.

## Record the outcome

| Outcome | Action |
| --- | --- |
| Required check, approved scope, or mandatory standard fails; or the user requests an in-scope fix | Return `changes-requested` with evidence. The coordinator records **Ongoing / Changes requested**. Executor handles authorized repair. |
| Required evidence or a finding decision is missing | Return a pending report with no verdict. Preserve the existing verification state and repair history. |
| Every required check passed and all findings are resolved | Return `pass`. Close only after any required landing is confirmed. |

Only the active coordinator saves the report under **Verification and integration** or in a linked note in the control checkout. Check the binding first; a stale result may be kept as history and cannot replace the current handoff. If waiting for evidence or a decision, record what is outstanding and yield through coordination. Resume a pending invocation only while it is current. A repair or different candidate needs a fresh review.

Before handing off or yielding, the coordinator [mirrors saved review and status artifacts to SiYuan](../trailweave-plan/references/siyuan-artifacts.md). If Executor is continuing closeout, include these changes in its next mirror. Delegated reviewers return evidence to the coordinator.

The active coordinator alone applies status writes. Standalone Verifier may act as that coordinator under the shared lock. Re-read the authority and validate scope, claim, invocation, candidate, evidence, and expected state before a write or retry. Record the pending transition and confirm it through the existing local or tracker procedure. When no landing is required, return the exact verified candidate and close as **Finished** without a verification label. If landing is required, keep **Ongoing** and continue through [Executor closeout](../trailweave-executor/SKILL.md#close-out-a-reviewed-ticket). A standalone Verifier holding the lock can invoke Executor in the same coordinating session. A delegated reviewer returns its result to the active coordinator.
