---
name: trailweave-prototype
description: Use when a decision about an interface, interaction, or system behavior needs a runnable example before you can make the call.
---

# Trailweave Prototype

Build a small runnable demo to answer one question. The outcome shapes a decision in Discuss. Production implementation requires approved scope and the user's authorization to build.

## Make the question observable

1. State what the demo should settle and what you expect the user to observe. Ask for clarification if a different reading would require a materially different demo.
2. Pick the lightest format that can show it. A standalone page may be enough for a state transition; a few switchable variants may help compare layouts. Reuse project tooling when it makes the demo easier to run.
3. Keep prototype code visibly marked and separate from production routes, state, and data. Use sample data and simulated integrations by default. A future plan to ship the idea does not turn demo code into a production change.
4. Give one clear run instruction and a short walkthrough. Expose the relevant state or behavior. Try the path that answers the question, including a failure or edge case if it matters. Say what you ran and what remains unverified.

For example, to see whether a failed payment preserves a cart, use a sample cart and a payment stub that fails once. Show the items and quantities before failure, after failure, and during retry so the reviewer can see what changed.

## Bring the result back

Tell the user what the demo showed, the limits of the evidence, and which decision it informs. Ask the user to make the call if it is still open. If the findings will help someone build or revisit the work, save them under `artifacts/work/<feature_domain>/prototype-findings.md` in the project repo. Reuse the existing feature domain and preserve prior findings.

Record the **question**, **scenario run**, **observed result**, and **decision or open question**. Retain the demo only if the user wants it or it helps explain or reproduce the result. Otherwise, dispose of your own scratch code once any useful findings are saved. Leave shared or user-owned files alone.

After saving prototype findings or a retained prototype artifact, [mirror them to SiYuan](../trailweave-plan/references/siyuan-artifacts.md).

Bring the result back to Discuss. If it changes agreed behavior, propose a revised PRD and preserve the approved scope until the user approves the revision.
