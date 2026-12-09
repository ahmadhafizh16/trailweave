---
name: trailweave-research
description: Use when a decision depends on a fact that needs checking against primary sources, such as what an API supports or how a dependency behaves.
---

# Trailweave Research

Answer the factual question holding up a decision. Give the user the answer, where it came from, and what it means for the decision.

## Check the evidence

1. State the question and check which version, environment, or scope matters. When the answer concerns an existing repo, check its code and pinned versions first.
2. Look for the source that owns the claim: official docs, a specification, source and tests for the relevant version, or a first-party API response. Use secondary material to find primary evidence.
3. Check that the evidence applies. If sources disagree, explain the difference that matters, such as a version mismatch. Say which claims are confirmed and which are still uncertain. If you cannot access suitable evidence, say what you could verify and what would settle the rest.

For example, if an SDK's old docs describe an operation that current source rejects, cite the relevant tag or revision and explain what the installed version actually supports.

## Bring the answer back

Lead with the answer. Cite the sources near the claims they support, using direct links or local paths with a version or revision when it matters. Close with the implication for the decision and any unresolved fact that could change it.

For a quick question, reply in the conversation. Write a durable note when the user asks for one or the finding is likely to matter to someone revisiting the decision. Use `artifacts/work/<feature_domain>/research.md` in the project repo, reuse the existing feature domain, and preserve unrelated findings. Give each reusable finding a question, answer, sources, and implication. If an approved decision needs to change, bring the evidence back to Discuss before revising it.

After saving a durable research artifact, [mirror it to SiYuan](../trailweave-plan/references/siyuan-artifacts.md).
