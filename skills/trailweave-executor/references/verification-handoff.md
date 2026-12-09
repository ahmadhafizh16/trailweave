# Hand off, repair, and land a candidate

Use the ticket's [implementation record](coordination.md#implementation-record) in the control checkout. The coordinator alone records review results and applies status writes under the project lock. Executor owns readiness. The chosen reviewer supplies a verdict or human approval for the exact candidate. Recheck the [current authority, claim, candidate, and scope](../SKILL.md#select-and-claim) before acting. A worker's report or a result for a different claim, invocation, or candidate authorizes no transition.

## Save the Handoff

Near the top of the implementation record, write **How to read this change** for a maintainer opening the code. Point to the exact base-to-candidate diff with a pinned repository link or a `git diff <base SHA> <candidate SHA>` command. For a saved diff, link the complete diff and name its base and digest. Name the source paths and entry points in reading order. Explain why the code is shaped that way, including which decisions or constraints explain a choice. Point to the relevant tests and what each proves. Use the worker's notes to help, and check the guide against the actual candidate before saving it.

For a note priority change: Start with the create-note handler, then follow it into `CreateNote`. The default lives in that use case so the API and importer apply the same rule. The regression test creates a note without priority and checks that the stored priority is `0`.

Record these fields under **Handoff**, linked from the ticket if kept separately:

- Ticket ID, claim owner/run ID, approved scope (version or snapshot), and acceptance checks.
- Starting SHA, candidate base SHA (if different), branch/worktree, and full candidate commit SHA. For a diff-only handoff, save the complete reproducible diff at a stable path with its base SHA and digest. A moving branch name, dirty checkout, or summary alone is not a candidate.
- What changed, links to the agreed test cases in the implementation plan when present, and the commands or manual steps, observed results, and evidence locations for tests and repository checks. Record the observed red and green results for behavior changes and which suite runs the new tests.
- For each required check still awaiting verification, name it, explain why, and give a way to verify the exact candidate: run it in the required environment or inspect a project CI run that establishes the check, environment, and result. The user's ability to run a required check can be that path in human review. Link agreed optional follow-ups separately; they are not evidence for required checks.
- Relevant time and extra memory costs and separate database/network call evidence, including query counts for affected collection paths when N+1 is plausible.

| Evidence | Coordinator action |
| --- | --- |
| Candidate is accessible, scope is current, and required checks passed or have an identified verification path | Save the handoff, then set `ongoing` / `awaiting-verification` (**Ongoing / Awaiting verification**). |
| Known required failure, required check with no known verification path, or uncheckable candidate | Record the gap and leave the current `ongoing` verification state unchanged. Do not submit it as ready. |
| Ready candidate awaiting a choice or review | Keep `ongoing` / `awaiting-verification`. Save the exact candidate, evidence, and what is pending. Resume that claim later using coordination; do not self-approve. |

## Choose the reviewer

Establish the [run-wide choice](coordination.md#implementation-record) before dispatching the first review, even if the first ticket has an override. If the user already selected a reviewer for the run, record that choice. Otherwise ask once: **“Do you want to review this yourself, or have Trailweave Verifier review it?”** Record the answer as `human` or `skill`. While awaiting it, keep the question pending in the run record, leave ready tickets Awaiting verification, and continue other authorized work. Reuse the recorded prompt or answer on resumption. Manual and autopilot are execution modes and do not imply a reviewer.

Once the run choice is set, apply an explicit ticket override for that ticket only; otherwise use the run choice.

If an override changes the reviewer for an in-flight ticket, supersede the old request. Keep its results as history and require a current result from the newly chosen reviewer.

- **Human:** Use [human review](../../trailweave-verifier/references/human-review.md) to present the candidate, then wait for the user's approval and any remaining check evidence. Do not dispatch the skill for this ticket.
- **Skill:** Use the independent review procedure below.

## Obtain and act on a skill review

1. Reconcile any prior review before dispatching or resuming. Use [Trailweave Verifier](../../trailweave-verifier/SKILL.md) in an independent reviewer context when available. If it is unavailable, report that and use a substitute only if the user explicitly chooses one. If the user switches to human review, follow the human review procedure above. For skill review, register a fresh invocation against the current claim, and send the ticket ID, claim owner/run ID, invocation ID, approved scope version or snapshot, exact candidate identity, and handoff. An approved independent substitute follows the same evidence and result requirements. The implementation worker cannot verify its own work. The reviewer returns the report to the coordinator.
2. Require the [review report](../../trailweave-verifier/references/review.md#report-the-result): the request binding, either `pass`, `changes-requested`, or a pending reason with no verdict, evidence for each required check, separate scope and standards findings and any user decisions, and whether landing is required. Count a pass only when all required checks passed, the candidate meets approved scope and mandatory standards, and remaining findings are resolved. If a fresh invocation supersedes an earlier one, ask the reviewer to reassess the current evidence and any unresolved findings; do not apply an earlier verdict or user decision as a result for the new invocation.
3. Under the lock, [validate the result binding](coordination.md#validate-a-post-claim-transition) against the current claim, invocation, scope, candidate, and authoritative state before acting. Keep the current handoff and status on a mismatch or unusable report. For a matching result, save the report or its link under **Verification and integration**:

   - **Pending:** Record the missing proof or user decision and what would resolve it. Keep **Ongoing / Awaiting verification** and leave repair history unchanged. Continue independent authorized work; resume this review when the missing evidence or decision is available.
   - **`changes-requested`:** Apply and confirm **Ongoing / Changes requested** (`ongoing` / `changes-requested`) before using the repair rules below.
   - **`pass`:** Use the shared closure rules below.

## Close an approved candidate

- With a current skill pass or a valid human approval and passing required checks, return the exact approved candidate. If no landing is required, the coordinator applies **Finished** without a verification field. A dependent still needs an authorized base that contains the required changes.
- If landing is required, the Executor coordinator keeps **Ongoing** and follows the landing procedure below. Use the recorded authorization, including [authorization in a human closeout request](../../trailweave-verifier/references/human-review.md#resolve-local-landing). Continue without asking for the same permission again or opening a separate Superpowers integration menu.

Use the [status write procedure for the current authority](coordination.md#confirm-a-transition-before-dispatch). Treat a transition as complete only when confirmed. Reconcile an uncertain tracker write by stable ticket ID before retrying; a failed snapshot refresh preserves the last valid snapshot and does not undo a confirmed tracker transition.

## Repair once

1. Apply the automatic repair only on the first rejection, when `automaticRepairUsed` is `false` and the finding is clear and repairable within approved scope. Before starting, save `automaticRepairUsed: true` in the implementation record together with a unique repair attempt ID, the rejected candidate and finding, the repair worktree, and the dispatch intent. Record the launch outcome and worker/run identity (or inline run), then the worker outcome and any resulting candidate evidence against that same attempt ID.
2. On recovery, use [claim recovery](coordination.md#resume-a-recorded-claim) and inspect the current claim and scope, recorded dispatch intent, worker liveness and outcome, and worktree/candidate evidence. Reconcile a completed result without relaunching. Resume an unfinished attempt with the same ID and preserved work only if the previous launch is known never to have started or the worker is confirmed inactive, and no prior launch can still start. Record renewed dispatch intent before resuming and append its outcomes to the same attempt. If launch or worker state is uncertain, pause without dispatching. Never clear the flag or authorize a second automatic repair.
3. Run the checks, refresh the reading guide and handoff, and request fresh review of the new candidate through the selected reviewer. Use the same readiness gate to return to **Awaiting verification**. On a second rejection, unclear finding, blocked repair, or scope change, pause in **Changes requested** and preserve the work and evidence. Take scope changes back to Discuss. Continue independent authorized tickets.

## Prepare a candidate for the landing target

Resolve the intended local target to its current SHA. If the candidate is a commit based on that tip, use it. If it is diff-only or its recorded base differs from the tip, the coordinator prepares a new commit in a clean, separate worktree at that tip:

- Carry the entire authorized ticket delta against the source candidate's recorded base, including the original implementation and any automatic repair. For a committed candidate, save `git diff --binary --full-index --no-ext-diff --no-textconv "$candidate_base" "$candidate_sha" --` output as `ticket_diff`. For a diff-only candidate, verify the saved diff's digest and use that file as `ticket_diff`.
- Apply the delta with `git apply --3way --index "$ticket_diff"` from the new worktree. Inspect the resulting delta against the new tip. It must implement the entire ticket and leave other changes in that tip intact. If there is a conflict, preserve the conflict worktree and durable claim, report the conflict, and leave the ticket **Ongoing** with dependents waiting.
- Commit the combined result, rerun readiness checks, and update the reading guide and handoff with the new base and full candidate SHA. Review this SHA through the chosen review path. An existing authorization for the same ticket and target stands; a verdict on the old candidate does not transfer.

## Land only the verified revision

1. Serialize landing in the Executor coordinator. Recheck scope, claim, status, and target authorization. Reconcile any pending landing before doing more work. If landing is still needed and the candidate is diff-only or its base differs from the target tip, [prepare the candidate for that tip](#prepare-a-candidate-for-the-landing-target) and obtain a current review before landing.
2. Recheck passing required checks and the review for the exact candidate. Verify that it descends from the verified base (`git merge-base --is-ancestor`). Record the pending integration ref, expected old SHA, and full verified candidate SHA. Use `git worktree list --porcelain` to choose the update path:

   - **Unchecked target:** If the ref can remain unchecked out during the update, advance it with an expected-old check:

     ```sh
     git update-ref "$integration_ref" "$verified_revision" "$verified_base"
     ```

   - **Default branch checked out only in the authorized control checkout:** Recheck that the checkout still has the target branch at the verified base and no Git operation in progress. Fast-forward from that checkout. Git will refuse a divergent history or overlapping edits, including untracked or ignored files. Unrelated working-tree changes need not be moved out of the way.

     ```sh
     git -C "$control_checkout" merge --ff-only --no-autostash --no-overwrite-ignore -- "$verified_revision"
     ```

   If the target is checked out outside the authorized control checkout or the update is unsafe or refused, preserve the checkout and report the specific blocker. If the tip changed, prepare and verify against the new tip when needed. For an uncertain update, reconcile the recorded intent with Git before retrying or closing.
3. Read the ref back and record confirmation that the exact verified SHA landed. Only then can the coordinator close the ticket as **Finished** (omit `verification`). Recheck any dependents against their newly authorized base before dispatch. Leave the ticket **Ongoing** while a required landing is unconfirmed.
