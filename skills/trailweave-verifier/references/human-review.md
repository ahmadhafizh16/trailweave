# Human review

Use this procedure when the user chose to review a published ticket themselves. The coordinator records the review and writes status. A standalone Verifier can act as coordinator under the [shared lock](../../trailweave-executor/references/coordination.md#one-coordinator-per-project), without taking over the claim. If another coordinator holds the lock, route the request or approval to it. No skill review runs for a ticket assigned to the user.

## Present the exact candidate

1. Check the current handoff and its reading guide. For an older record without a guide, complete it from the actual candidate using [Executor's handoff](../../trailweave-executor/references/verification-handoff.md#save-the-handoff). If the claim or an applicable [project closeout rule](#resolve-local-landing) specifies the intended local target, have Executor [prepare the candidate for that target](../../trailweave-executor/references/verification-handoff.md#prepare-a-candidate-for-the-landing-target) before registering a new presentation. Preparation happens in isolation; the target branch stays at its current tip.
2. Register a human review request with the ticket ID, claim owner/run ID, review invocation ID, approved scope identity, and full candidate SHA or saved diff with base and digest. When replacing a request, update the current handoff binding and preserve the old request and presentation as history.
3. Show the user the ticket ID, exact candidate and how to open the change, the reading guide, and which required checks passed or remain open. Save the presented binding and who received it under **Review**. A saved handoff alone does not establish that the user saw it.
4. Leave the ready ticket **Ongoing / Awaiting verification**. Continue independent authorized work. When yielding, save the pending review and release the lock through coordination. Resume a recorded human review with the same presentation while its binding is current; taking a new lock does not invalidate it.

## Accept the user's decision

When the user says “mark ticket A done,” resolve the stable ticket ID and reread the authority, claim, handoff, and presentation under the lock. Accept human approval only for a ticket in **Ongoing / Awaiting verification** with a current human review request. The user's message is approval of the exact candidate they were shown for that ticket. If there is no confirmed presentation, the binding changed, or the message could refer to a different candidate, show the current candidate when it is ready and ask for fresh approval. Keep the old result as history.

Resolve [local landing authorization](#resolve-local-landing) from the same request. Check the passing evidence for every required check. If a result is missing or inconclusive, save the user's decision against the current binding with the review still pending. Ask them to confirm that specific check ran and passed on that candidate, or provide the result. Record the command or manual steps, environment, and outcome they report, attributing it to them. Reuse the decision once the checks are satisfied if the binding is still current. Keep recorded failures or violations of approved scope or mandatory standards open until resolved. Approval alone does not clear a required failure or consume an automatic repair.

If review confirms a required failure after submission, the coordinator records **Ongoing / Changes requested** using the existing status procedure. Missing evidence on its own stays **Awaiting verification**.

Record the user's identity and words, the exact review binding, and supporting check evidence under **Verification and integration**. Label it **Human approval**. Use the [shared closure rules](../../trailweave-executor/references/verification-handoff.md#close-an-approved-candidate).

## Resolve local landing

Use the local landing target already authorized in the claim. In manual review, a claim with no target can gain one at closeout in either of these ways:

- The user explicitly names the local target in the closeout message, for example, “mark ticket A done and land it on local `main`.” The message can approve the presented candidate and authorize landing at once.
- The user's instructions for this project explicitly say that an unambiguous “mark done” request for a presented ticket authorizes landing on a named local branch. Check the current instructions for the control checkout. Honor an explicit review-only instruction or a different authorized target ahead of this convention.

Record the exact `refs/heads/...` target and the source of authorization in the existing **Claim** under the shared lock. If there is no authorized target, finish the review without landing. An explicit landing request can be recorded while review evidence is pending. Only approval of the exact presented candidate with passing required checks can lead to landing. When the candidate changes, the same landing authorization still applies to the ticket and target; present the new candidate for approval. Pushes require their own authorization.
