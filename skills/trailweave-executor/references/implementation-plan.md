# Plan a Trailweave ticket

The approved PRD and published ticket define what to build. The implementation plan tells one ticket worker how to build and test it at the authorized starting SHA. If the scope records disagree or a proposed step changes agreed behavior, pause that ticket, keep its current work and status, and take the decision to Discuss. Plan handles any revised ticket; resume changed scope only with fresh execution authorization.

## Write the plan

- For each new ticket execution, keep one plan at `artifacts/work/<feature_domain>/implementation/<ticket-id>-plan.md` in the authorized control checkout. Use the exact recorded ID, including legacy case. For example, `INS-021-plan.md` accompanies `INS-021.md`; `ins-19-plan.md` accompanies `ins-19.md`. The linked record holds the claim, candidate, actual results, and review.
- Read the code and tests at the authorized starting revision. Bind the plan to that SHA and to the approved scope. Link the plan and its version (commit or digest for a working file) in the implementation record. Give the worker a readable path to that exact version from its worktree, or an exact read-only copy when it cannot read the control checkout.
- If Superpowers `writing-plans` is available, use its task structure, file map, interfaces, and verification techniques. Use Trailweave's paths, authorizations, and one-worker-per-ticket dispatch. All tasks in the document belong to that ticket. Use the same format when the skill is unavailable. Save the plan only under Trailweave `implementation/`, with no second copy in `docs/superpowers/plans/`.
- On resumption, reuse the plan already recorded for the claim, including an existing plan outside `implementation/`. Preserve its path and review history. If an authorized repair or base change needs different steps, record that dispatch's base and plan version before launching it. Preserve the original claim base and previous candidate history. For a legacy claim with no plan, prepare one if build work remains; a pending review or landing does not require a retrospective plan.

### Choose tests before execution

For published tickets, use these steps in Executor with or without Superpowers:

1. Read `Preferred starting test` from the project's root `AGENTS.md` and `CLAUDE.md` where present in the control checkout. If no preference is recorded, recommend a **business-workflow (feature) test** through a public entry point, such as testing invoice posting and its stock movement through the API with a test database. If a conflicting project preference affects the choice, surface it when asking. When the default does not fit, propose a test that covers the ticket's main risk: unit for an isolated rule, frontend for a UI interaction, or end-to-end for a critical flow across the running system.
2. Before implementation, show the proposed first test, the other required cases, and any useful optional cases. Ask the user to confirm or override the first test and choose which optional cases to add now or leave as follow-ups. For a behavior-preserving change, propose the existing checks that protect it. For a docs-only change, propose a concrete verification step if no new test is needed. Reuse explicit choices for the ticket or an identified batch, including approval of a plan that names the choices. Ask only about decisions that are still open. Test selection alone does not authorize execution.
3. Record the confirmed choices in the plan. If waiting for a choice, leave that ticket's status unchanged and follow the coordinator's handoff and lock rules at pause. Recheck the scope and starting revision before claiming or dispatching. Reuse confirmed choices on resumption or in-scope repair; ask only about unresolved choices for remaining build work. A review or landing alone does not need new test selection or retrospective case docs.

### Plan format

Start with the ticket ID and goal, the approved PRD and ticket, the starting SHA, the approach and relevant stack, and the constraints and exclusions. Map the files to their responsibilities. List the specific edge cases and failure modes the worker and reviewer should check.

Before the task list, write a **Test strategy** section: the first test and its type (or the agreed verification step), required checks and extra tests selected for this ticket, and any user-approved optional follow-ups. Keep follow-ups as unchecked TODOs with their scenario, expected behavior, and reason for deferral. Link a separate ticket if it is approved and published through [Trailweave Plan](../../trailweave-plan/SKILL.md). Required checks cannot become follow-up TODOs.

Use `### Task N: <deliverable>` for each independently checkable part. List exact file paths and the interfaces the task consumes or produces. Write each test case under the task it checks. Give it a name and type, the behavior or acceptance check it covers, its setup and inputs, the action, and the expected observable result. For a new automated test, include the target file and fenced test code with its assertions. Link existing test cases by file and name. For a manual check, include the exact steps and expected result.

Use checkboxes for steps. For a feature or bug fix, start with the agreed test and give the command and expected failure before the code change, followed by the command and expected pass. Repeat for remaining behavior changes, then run the required repository checks. For existing or additional coverage that already passes, name the expected pass. Include fenced code for the production changes that need to be explicit. A small function can appear in full; for larger changes show the relevant snippets and point to code to reuse. State the evidence the worker must return. Any commit step follows the project's authorization and Angular commit convention.

For example, when a ticket changes only date formatting, the user might choose a unit test first:

### Test strategy

- **First test:** Unit test for preserving the selected local day (Task 1).
- **Required before review:** The local-day regression case, typecheck, and the normal test suite.
- **Follow-up TODOs:** None.

### Task 1: Preserve the selected local calendar day

**Files:** Modify `src/web/lib/calendar-date.ts`. Test in `tests/calendar-date.test.ts`.

**Interface:** `formatLocalCalendarDate(date: Date): string` formats a valid date as `YYYY-MM-DD` using the local calendar. This example assumes the existing function uses UTC.

- **Test case:** Preserve the selected day when UTC is already on the next day (unit, first).
- **Covers:** Date strings use the local calendar day.
- **Setup and input:** `TZ=America/New_York`, November 1, 2026, at 23:30 local time.
- **Action:** Format the selected date.
- **Expected:** `2026-11-01`.

- [ ] Add the regression test in `tests/calendar-date.test.ts`.

```ts
import { expect, test } from "bun:test";
import { formatLocalCalendarDate } from "../src/web/lib/calendar-date";

test("preserves the selected day late in the local evening", () => {
  const selected = new Date(2026, 10, 1, 23, 30);
  expect(formatLocalCalendarDate(selected)).toBe("2026-11-01");
});
```

- [ ] Run `TZ=America/New_York bun test tests/calendar-date.test.ts`.
  Expected: FAIL because UTC formatting returns `2026-11-02`.
- [ ] Use local date fields in `src/web/lib/calendar-date.ts`.

```ts
export function formatLocalCalendarDate(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}
```

- [ ] Rerun the focused command. Expected: PASS with `2026-11-01`.
- [ ] Run `bun run typecheck` and the repository's `bun run test`. Expected: both exit zero. Return the exact candidate, actual results, and any deferred checks.

## Keep temporary Superpowers files in the working checkout

If a Superpowers technique needs scratch files, create `artifacts/.superpowers/` in the worktree where the task runs. In Git projects, create `artifacts/.superpowers/.gitignore` containing `*` if no ignore file exists there. Preserve an existing ignore file and confirm the output paths are ignored before writing.

For ticket briefs, logs, and review packages, use `artifacts/.superpowers/sdd/<ticket-id>/<run-id>/`. Give `task-brief` and `review-package` their explicit `OUTFILE` paths in that directory, using the recorded base and candidate for committed reviews. Use the local helper's supported arguments. If a helper cannot take an output path, write the brief or package directly at the Trailweave scratch path. The installed `sdd-workspace`, `task-start`, and `task-done` helpers write to worktree-root `.superpowers/`; use Trailweave's dispatch, test commands, and handoff record in their place. If using Superpowers' visual companion during Discuss, pass the worktree's `artifacts/` directory as `--project-dir` so its output also lands under `artifacts/.superpowers/`.

Keep temporary files out of commits. Record the evidence needed to resume and verify work in Trailweave's durable records, including any required stable candidate diff. Preserve artifacts for existing runs at their recorded paths.
