# Coordinate ticket claims and status writes

Use the stable Trailweave ticket ID and the authorized project checkout.
`artifacts/work/board.json` sets `source`: the index owns status in `local`
mode, and the tracker owns status in `tracker` mode. Neither a tracker
snapshot nor an implementation record is a status authority.

Validate the version 1 index: `schemaVersion: 1`, a `project` name, a valid
`source`, and `tickets` in publication order. Each entry has a unique `id`,
`title`, `featureDomain`, `path`, `status`, and a `blockedBy` array.
Domains use lowercase hyphenated slugs. Accept current IDs such as `INS-001`
with `<feature_domain>/tickets/<ID>_<type>_<description_slug>.md` paths and
legacy lowercase IDs with `<feature_domain>/tickets/<id>-<slug>.md` paths.
Use exact recorded IDs for lookups and dependencies. Status is `backlog`,
`ongoing`, or `finished`. Only `ongoing` may carry `verification`:
`awaiting-verification` or `changes-requested`.
If present, `trackerUrl` is an absolute HTTP(S) URL. A tracker snapshot
requires `refreshedAt`, the ISO 8601 time of the last successful refresh.
See [the board specification](../../trailweave-plan/references/project-board.md#index-format).

## One coordinator per project

Use the single authorized [control checkout on the default branch](../../trailweave-plan/references/project-board.md#control-checkout) for the project's records, including handoffs and review results. Defer new writes and dispatch if that checkout is unavailable or records are split. Plan uses the same checkout and lock from its first publication. A standalone Verifier also uses them. Workers and delegated verifiers return results to the active coordinator, who writes the authoritative records and status.

1. Before reading project records for coordination, resolve the Git common
   directory from the control checkout with
   `git rev-parse --path-format=absolute --git-common-dir`.
   Acquire `handrail-coordinator.lock` in that directory with one atomic
   `mkdir` (without `-p`). Linked worktrees share this lock; separate clones
   do not. If tracker checkouts cannot route all Trailweave writes through
   one coordinator, leave the claim undispatched and do not write status.
2. Write a fresh, unique lock owner/run ID and a liveness reference (such as
   the session ID) to `owner` inside the lock directory. Use a new lock
   owner ID on every acquisition. If `mkdir` fails, wait for release or
   defer without writing or dispatching. A lock with missing owner information
   still prevents acquisition.
3. Keep the lock throughout the active Executor run, including while workers
   and verifiers are working and while reconciling their results. Do not
   release it after dispatch. Before yielding, reconcile every launched
   worker and verifier and save a durable handoff in the control checkout,
   including pending status or integration work. Release only a lock you
   acquired whose `owner` matches your run: remove that file and use `rmdir`
   on the empty directory. Never delete a lock recursively.

Plan holds the lock from its first publication read through the final write
or tracker refresh. An active Executor run makes Plan wait or defer, never
publish independently. Plan's source selection is unchanged; projects
without Git still publish without a Git lock.

### Recover an abandoned lock

Ordinary acquisition uses only `handrail-coordinator.lock`. To recover an
abandoned lock, identify its recorded owner, confirm the run is inactive, and
obtain explicit authorization to remove that lock for that exact owner/run
ID. Age alone is not proof. Then:

1. Acquire a recovery guard with atomic `mkdir` of
   `handrail-coordinator.recovery.lock` in the same Git common directory.
   Record your ownership there as for the coordinator lock. If the guard
   cannot be acquired, stop without touching the coordinator lock.
2. While holding the guard, re-read the coordinator's `owner`. Proceed only
   if it is still the exact authorized abandoned owner and inactivity is
   confirmed. If the lock, owner, or liveness evidence is missing or changed,
   or the directory contains anything other than the expected `owner`, stop.
   Remove only that file and use `rmdir` on the empty lock directory. Stop
   if removal fails.
3. Try ordinary acquisition. If a normal claimant wins after removal, do
   not remove or alter the new lock. On every exit after acquiring the
   recovery guard, release it only if you still own it, using the same file
   removal and `rmdir` steps.

## Implementation record

Under the lock, keep one record per ticket in the control checkout at
`artifacts/work/<feature_domain>/implementation/<ticket-id>.md`. Save it
before changing status and update it as outcomes are confirmed. Add the
reading guide once there is a candidate to describe. New and existing claims
can be resumed before a guide is available; complete it for the current
candidate before review. Use these sections:

```markdown
# <ticket-id>

## How to read this change
<exact diff, reading order through source paths and entry points, reasons for the choices, and tests with the behavior they prove>

## Claim
- Owner/run ID: <unique coordinator run ID>
- Starting revision: <commit SHA>
- Branch: <implementation branch>
- Mode: <manual or autopilot>
- Required landing: <exact authorized refs/heads/... and authorization source, or none in manual mode>
- automaticRepairUsed: <true or false>
- Pending status transition: <claim owner/run ID, handoff if applicable, previous and requested state including verification, or none>

## Approved scope
<ticket and approved scope links, acceptance checks, authorized boundaries, and implementation plan path and version when present>

## Review
- Executor run: <original run ID and link to its first review record, or none for standalone>
- Run choice (first review record only): <human, skill, or awaiting answer>
- Ticket override: <human, skill, or none>
- Human presentation: <exact request binding and who received it, or none>

## Handoff
<dispatch intent, expected worker or verifier invocation, revision being checked if known, outcome, and any reassignment>

## Verification and integration
<verification evidence and any pending or confirmed integration revision, or none>
```

The [implementation plan](implementation-plan.md) records intended steps and expected results. Keep actual outcomes and the exact candidate in this record. Plan checkboxes and temporary helper files do not confirm status.

Set `automaticRepairUsed` to `false` only on a new record. Once it is `true`,
preserve it across retries, resumes, and changes of owner.

Keep the run's choice in the implementation record for its first ticket
ready for review. Reference that record from the other tickets as they
join the run. Use the original run identity when resuming under a new lock
owner. A new run has no inherited choice. A ticket override changes only
that ticket. A missing `Review` section in an older record means no choice
has been recorded for that ticket; look up any applicable run choice before
asking.

## Confirm a transition before dispatch

1. With the lock held, re-read and validate the board, the matching ticket,
   and any existing implementation record in the control checkout. Check
   authorization, approved scope, and current status. For a new claim the
   ticket must be `backlog` and each blocker must be `finished` in the
   current authority. Use live tracker reads for these checks in `tracker`
   mode, not the snapshot. There is no separate **Ready** state. Use
   recovery for a recorded claim instead of overwriting it. A ticket
   already `ongoing` without a recorded claim is not a new claim.
2. For every post-claim transition, validate the current claim and handoff
   as described below. Resolve any recorded pending transition before writing
   a new one. Save the claim owner, handoff if applicable, previous state,
   and requested state before changing status. A new claim requests
   `backlog` to `ongoing`. Use the source-specific procedure below.
3. Record confirmation and clear the pending transition only when the
   authority confirms the requested state. For a newly confirmed claim, the
   recorded owner saves the dispatch intent, launches one worker, and records
   the handoff without releasing the lock. If the transition is unresolved,
   keep it pending and do not dispatch.

### Validate a post-claim transition

Before work or verification starts, record and send the ticket ID, current
claim owner/run ID, and a unique invocation ID for this request. Bind checks
and integration to the recorded candidate revision as well. Require results
to carry the binding from their request. A standalone Verifier records the
binding under the same lock before checking; taking the lock does not
transfer the claim.

Before any post-claim status write or retry, re-read the claim and handoff
under the lock. Compare the transition's binding and any result with those
records, including the invocation and the revision where applicable. Check
that the transition is valid from the current authoritative state. If the
binding or required evidence is missing or does not match, report the
mismatch and leave status and the current handoff unchanged. Do not apply a
late result from a previous owner or superseded invocation, or relabel it
with the current IDs.

Record `finished` only with a current skill pass or a current human approval
with the required checks satisfied, and after any required integration has
succeeded. Keep the ticket `ongoing` while required integration is pending
or unsuccessful, and record the outcome in the implementation record.

### Local authority

Build the candidate index from the re-read board, changing only the requested
ticket state. Validate the entire candidate against version 1, including
unique IDs and resolvable blocker references. Write it to a temporary file in
the same directory and atomically rename it over `board.json`. An invalid
candidate leaves the current file untouched. Re-read the replaced index to
confirm the exact requested state.

### Tracker authority

Find exactly one issue by its stable Trailweave ID. Use the project's existing
state mapping, including verification when it is part of the transition.
Stop if the issue or mapping is missing or ambiguous. Set the mapped state
and verify the result from a definitive tracker response for that ticket and
state, or from a live read of the issue. Do not require or invent a tracker claim
token, custom field, or new status. The local implementation record holds
the pending transition.

If a write times out or has an unknown outcome, re-read the issue from the
tracker by ID and compare its state with the recorded request:

- If the authoritative read confirms the requested state, record success
  without a second write.
- Retry only if the tracker establishes that the prior write did not apply
  and cannot still apply, and a fresh read confirms the previous state and
  continued eligibility. Seeing the previous state alone does not rule out a
  delayed write.
- If the outcome remains unknown, including an invalid or unavailable
  authoritative read, retain the intent and the last valid snapshot. Report
  the uncertainty without a second write or a dispatch.

After confirming the tracker transition, refresh the board snapshot under the
lock. Use the last valid index as the publication list. Reconcile every
published ID against the tracker. Update status and verification in the
existing entries without changing membership or order. If a tracker list
omits an issue, look it up by ID. If any published entry cannot be
reconciled, or the candidate fails validation, leave the last valid
`board.json` bytes (including `refreshedAt`) untouched and report the failure.
Otherwise replace the validated full snapshot with the same atomic file
procedure. A failed refresh does not undo a confirmed claim or warrant
another status write; the confirmed claim may still dispatch once.

## Resume a recorded claim

Under the lock, re-read the record and authority. Confirm the previous worker
is inactive and the authority still permits resuming its work. Require
explicit authorization before reassigning the recorded claim to a different
owner, even if the lock is gone. Check the branch and starting revision, then
record any authorized change of owner without resetting `automaticRepairUsed`.

For a pending transition, check the requested state before acting. If the
authority already shows it, record what applied without replaying the write.
This does not validate the old result for a successor's handoff. In local
mode, the recorded previous state shows the replacement did not apply. In
tracker mode, use the reconciliation rules above. Leave an unexpected or
unconfirmed outcome pending. Before retrying a transition, check that the
intent still belongs to the current claim and handoff; never replay a prior
owner's intent under a new owner. A successor needs a new validated intent,
after resolving the prior outcome. Check the recorded handoff and any pending
integration revision against actual work before repeating an action. Launch a
replacement only after confirming a prior launch is not running and cannot
still start. Recovering the lock alone does not transfer a claim.
