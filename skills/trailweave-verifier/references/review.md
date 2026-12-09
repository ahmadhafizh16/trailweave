# Review evidence and findings

## Pin the candidate

Use the handoff's full commit SHA and base SHA, or its saved complete diff with base SHA and digest. Resolve the commit or verify the diff's bytes and apply it to the stated base in a clean temporary checkout. Compare the entire candidate against the base, including changes outside the files named in the handoff. A moving ref, dirty checkout, missing object, or invalid digest does not identify something Verifier can check.

A matching digest confirms which bytes were saved. If capture records show the export omitted part of the recorded candidate, report an uncheckable handoff with no verdict and request the complete candidate. A branch tip or CI run for a different revision is not evidence of an incomplete export. If the reproducible candidate lacks required behavior, report the failure with evidence.

## Check acceptance and standards

- Read the ticket and current approved scope. Use the project's documented standards and [Executor coding standards](../../trailweave-executor/references/coding-standards.md) where project rules are silent. Check whether the tests actually exercise the agreed behavior, through the public interface where required.
- For a change that crosses a [backend module boundary](../../trailweave-executor/references/backend.md#cross-a-module-boundary-orders-and-invoices), check imports and data access against the owning module's public contract. Use the project's boundary checks where available. When a local implementation is replaced by a service client, verify that callers can still distinguish a business result from an unavailable dependency.
- For every required check, record the criterion, command or manual steps, relevant environment, observed outcome, and inspectable evidence. Run checks on the exact candidate when possible. Use project CI evidence when you can inspect the job or artifact and establish that it ran the required check, in the required environment, against this exact candidate. Verify what the job actually executed and its observed result.
- Keep scope and standards separate. Under **Scope**, report missing, incorrect, or unapproved behavior. Under **Coding standards**, report documented violations and explain the impact of advisory concerns. Cite the requirement or rule and evidence such as a file and line, output, or observed behavior. A confirmed breach of approved scope or a mandatory rule blocks a pass. A confirmed failure is still a failure when a different required check is unverified; record both.

For example, a staging migration job whose log shows the reviewed SHA, required replay command, staging environment, and successful data checks can satisfy that check without staging access. A green pipeline that skipped the replay, checked another revision, or ran in a different environment leaves it unverified. The same staging job reporting missing rows is a required failure. A commit-bound result cannot verify a saved diff without evidence tying the job to that exact diff and base.

## Resolve findings

Show each finding, its evidence, and its consequence. Ask the user about findings that do not establish a required failure. Bind the answer to the finding and the current review, and record it before issuing a verdict.

| Decision | Record and act |
| --- | --- |
| Dismiss | Record the decision and reason. No fix or recheck is needed for the dismissed finding. |
| Fix | Return an actionable `changes-requested` verdict if the fix is in scope. Changes to agreed behavior go to Discuss for approval, not automatic repair. |
| Pass with a note | Record the accepted concern in the final review. The required checks and closure rules still apply. |
| No answer | Keep the finding pending. A pending decision by itself has no verdict and does not consume an automatic repair. |

A required failure cannot be dismissed into a pass. If the user wants to drop or change an approved requirement, return to Discuss for revised scope and authorization.

## Report the result

Include these fields in order, whether sending the result or saving it:

1. **Binding:** ticket ID, current claim owner/run ID, review invocation ID, approved scope version or snapshot, and full candidate SHA or saved diff identity (base SHA, path, and digest).
2. **Verdict or pending reason:** `pass`, `changes-requested`, or the missing evidence or decision without a verdict. For each gap, name what would resolve it.
3. **Required checks:** one entry per check with criterion, command or steps, environment, observed result, and evidence location. Mark unavailable or skipped checks explicitly.
4. **Scope** and **Coding standards:** separate sections, even if one has no findings. Include the finding disposition and the user's decision where applicable.
5. **Closure:** verified candidate, whether landing is required, and current landing confirmation or what is outstanding. Report closure only after the coordinator confirms the authoritative write.

## Common mistakes

- A worker summary or a green badge is a lead to inspect. Neither proves a required check passed.
- A manually closed branch does not make a dependent eligible on a base that lacks the required change.
- A prior verdict, user dismissal, or landing confirmation does not authorize closure for a different claim, invocation, or candidate.
