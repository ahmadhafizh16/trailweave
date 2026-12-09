---
name: trailweave-manager
description: Use when asked for Trailweave project status, what to do next, or a project manager or orchestrator for Discuss, Plan, Execute, and Verify.
---

# Trailweave Manager

Give the user one place to check progress and start or resume Trailweave work. Read existing records for status. Run requested actions through the stage that owns them, in the current conversation.

## Locate the project's records

In a Git project, resolve the established default branch and its [control checkout](../trailweave-plan/references/project-board.md#control-checkout). For a read-only request, use that checkout if available, otherwise read the committed files directly from the default ref (for example, `git show refs/heads/main:artifacts/work/board.json`). Name the branch and its commit, if any, and say if the report includes uncommitted records.

If the checkout you started from or a former control checkout contains unreconciled records, report both sources and which records or claims are missing from the default branch. Label the default board as stale or incomplete. Preserve the other checkout, including uncommitted work. Keep status read-only and obtain separate approval to reconcile the records before starting new work or updating status.

## Explain where things stand

1. Use the project's control records. For a project-wide update, summarize across feature domains. For a named feature or ticket, focus on that scope and its blockers, including blockers in other domains.
2. Read `artifacts/work/board.json` using the [project board reference](../trailweave-plan/references/project-board.md). In `local` mode, use the board's status. In `tracker` mode, check the tracker by stable ticket ID, including blockers. Label any unconfirmed snapshot values with `refreshedAt` and say which current states are unknown. Distinguish an empty board from a missing or invalid one.
3. Read relevant PRDs, published tickets, and [implementation records](../trailweave-executor/references/coordination.md#implementation-record). Separate proposed scope and draft tickets from approved scope and published tickets. An unchanged approved Foundation handoff still counts as scope. A proposed revision leaves existing approval in force for unchanged scope.
4. Report the current state, what is blocking progress, and one useful next action, with links to the supporting records. For a project-wide report, summarize ticket counts by state when confirmed. Use **Backlog**, **Ongoing**, and **Finished**, with review labels where applicable. In Git projects, distinguish a verified candidate or staging landing from delivery on the default branch. Before reporting default-branch delivery, confirm the approved change is present on that ref; report pending landing or pending record commits separately.

Status and “what should we do next?” requests are read-only. A generic “continue” after a status report is not permission to pick up a ticket. Resume only when the request or conversation identifies an authorized workflow; if several are possible, ask which one the user means.

For example: `auth-02` is **Ongoing / Awaiting verification** and `auth-03` is in **Backlog**, blocked by it. The next move is for the human reviewer to review the current `auth-02` candidate linked in its implementation record.

## Start or resume the requested stage

For a stage that writes project records, confirm the same authorized default-branch control checkout before routing it in a Git project. Load the appropriate skill with that checkout, the resolved scope, evidence links, and the user's authorization or decision. Let that skill enforce its prerequisites. Ask only for missing information that affects the action.

| User request | Route |
| --- | --- |
| Discuss a feature or a material change to approved scope | [Trailweave Discuss](../trailweave-discuss/SKILL.md). Use the relevant decisions and any current proposal. |
| Plan an approved feature or publish a reviewed breakdown | [Trailweave Plan](../trailweave-plan/SKILL.md). If scope is still proposed, surface the open decision or approval needed in Discuss. Publishing requires approval of the exact drafts and destination. |
| Execute a published ticket or resume authorized work | [Trailweave Executor](../trailweave-executor/SKILL.md). Carry the explicitly authorized ticket IDs or autopilot set. For an authorized small change or scoped fix that qualifies for [Discuss's direct Development path](../trailweave-discuss/SKILL.md#approve-the-prd), use that path. |
| Verify a candidate or record human approval | [Trailweave Verifier](../trailweave-verifier/SKILL.md), or route to the [active coordinator](../trailweave-executor/references/coordination.md#one-coordinator-per-project) if it owns the review. Preserve the user's review choice and bind the request to the current exact candidate. |

Advance only as far as the user's request and the stage's approvals allow. When the user authorizes delivery to the default branch, follow the project's approved integration process and check the resulting ref and records. Approval to execute, verify, or land on a staging branch does not by itself authorize a default-branch merge or a push. Report the resulting state and the next decision or action. If a required stage skill is unavailable, name it and report the blocker. Use an alternate planner or executor only when the user explicitly requests it for that work.
