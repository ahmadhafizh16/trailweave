---
name: trailweave-discuss
description: Use when a new feature or substantial change needs agreement on its goals, scope, behavior, terminology, or design decisions before development.
---

# Trailweave Discuss

Work through one feature or change with the user and record the agreed scope in a product requirements document (PRD). Return to Discuss whenever new work raises a material question. A first React app and a later registration feature each get their own discussion and scope; reuse the app's agreed choices when they still apply.

## Start with what the project knows

- Read the relevant code, tests, and existing decisions before asking questions the repo can answer. If current behavior and the user's description differ, show the difference so the user can decide which behavior is intended.
- Read `artifacts/GLOSSARY.md`, relevant records in `artifacts/adr/`, and existing PRDs and notes for the feature domain. Previous approved `artifacts/work/<topic>/foundation.md` handoffs still apply to the scope they cover. In an older project, also read established records outside `artifacts/` as context. Leave migration to a separate decision.
- Establish the goal, who the change serves, what is in scope, and what successful behavior looks like. Reuse answers already given.
- Ask the unresolved question that would most change the build. Use a concrete example or edge case to explain the stakes. If there is a real choice, show the trade-off and recommend an option.
- When the next decision needs evidence, use `trailweave-research` if available. When it needs something the user can try, use `trailweave-prototype` if available. Bring the answer back to the discussion.

For example, if “account” means both a person who signs in and a team that owns projects, check how the code uses it. Ask whether `User` and `Workspace` are the intended terms, then test the distinction with a person who belongs to two workspaces.

## Record decisions as they settle

Write project records under `artifacts/` in the repository where the user is working. Use lowercase, hyphenated domain and feature slugs. Reuse an established compatible domain; for an older folder such as `user_accounts`, use `user-accounts` for new records and link back to the original records in place. Choose a separate feature slug for each PRD and create files and directories as needed.

| Path | What belongs there |
| --- | --- |
| `artifacts/GLOSSARY.md` | Shared project terminology. |
| `artifacts/adr/` | Shared architecture decision records and their history. |
| `artifacts/work/<feature_domain>/prds/<feature>.md` | The proposed or approved feature PRD. |
| `artifacts/work/<feature_domain>/research.md` | Research findings worth revisiting. |
| `artifacts/work/<feature_domain>/prototype-findings.md` | Prototype questions, results, and implications worth keeping. |
| `artifacts/work/<feature_domain>/fixes/` | Bug records: current behavior, expected behavior, and verification. |
| `artifacts/work/<feature_domain>/patches/` | Reviews of proposed diffs that need their own record, including diffs unrelated to bugs. Link to a fix when the patch addresses one. |
| `artifacts/work/<feature_domain>/implementation/` | Development notes worth keeping. |
| `artifacts/work/<feature_domain>/tests/` | Test plans or verification notes. Runnable tests belong with the project's code. |

**Glossary:** When a project term is agreed, update `artifacts/GLOSSARY.md` in the same round. Give the preferred term a short definition and list confusing alternatives when that helps. Keep implementation details in the relevant work note or ADR. If an agreed term changes later, update its definition and any affected references.

**ADRs:** When the user agrees to a consequential decision with a real trade-off or a meaningful cost to reverse, record it in `artifacts/adr/` in the same round. Follow the existing numbering; start with `0001-<decision>.md` for a new directory. Record the context, choice, and reason. Include alternatives or consequences when they explain the choice. For an agreed reversal, link the new ADR to the old one and mark the old record superseded with a link back when it lives in `artifacts/`. Preserve the original rationale.

## Settle the design

If Superpowers `brainstorming` is available, use its discovery and trade-off techniques here. Record the approaches, selected design, and rationale in the Trailweave PRD; PRD approval is the design approval. Follow the Trailweave handoff below. Save visual companion files, when used, in the [temporary Superpowers directory](../trailweave-executor/references/implementation-plan.md#keep-temporary-superpowers-files-in-the-working-checkout).

Check these topics during the Q&A. In the proposed PRD's **Design decisions**, include the two frontend entries for UI work and always include **ERD** and **API contract** entries.

- **Frontend framework:** Name the framework the feature will use, or record the decision to use none. Reuse the project's established choice when it fits. If the choice is open, ask the user about it.
- **Design direction:** Record the intended look and feel, with a link to the project's design guidance or agreed references when available. Reuse the project's established direction when it fits. If the direction is open, ask the user separately from the framework question. Ask one question at a time.
- **ERD:** Include an entity relationship diagram for a new or changed data model, even for one entity. Sketch it during the Q&A when it helps settle a choice. Show the relevant entities, relationship cardinality and optionality, and keys or constraints that affect behavior. Distinguish the current and proposed designs when revising a model. Link an unchanged ERD if its relationships or constraints matter to the feature. If no data-model work applies, mark **Not applicable** and say why.
- **API contract:** For new or changed operations, document the method and path or operation name, request and success response examples, and relevant auth, validation, and errors. Link the relevant part of an unchanged contract. If there is no written contract for an existing operation, cite its source or tests and summarize the behavior the feature relies on. If no API is involved, mark **Not applicable** and say why.

Keep short diagrams and contracts in the PRD. Link larger artifacts from their entries. For example, a copy card that displays a field from an existing endpoint can link that endpoint's contract and mark the ERD **Not applicable** because the data model stays the same.

When revising approved scope, put new diagrams and contracts inline in the proposal or link separate draft files. Keep the approved PRD and its linked artifacts intact until the revision is approved.

## Approve the PRD

1. Resolve questions that materially affect scope, design, or acceptance. To hand off a smaller scope, agree on its boundary and identify what is still open.
2. Present the PRD and save it as **Proposed**. Include **Goal**, **Scope** (including what's out of scope), **Design decisions** (choice, reason, and implications), and **Acceptance** (observable checks and how to verify them where useful). Before asking for approval, check that the applicable frontend choices are settled and the ERD and API contract entries contain the artifact, a working link, or a reason they do not apply. Link to relevant glossary entries, ADRs, and findings. For a material revision, use `<feature>.proposed.md` beside the approved PRD until the revision is approved.
3. Get explicit approval of the PRD and mark it **Approved**. For an approved revision, apply it to `<feature>.md` and mark the separate proposal as applied if it is retained. Agreement on one design choice does not approve the PRD. Carry approval forward for unchanged scope. Implementation requires the user's authorization; an approval can include that authorization if the user says so explicitly.
4. Use `trailweave-plan` when the approved scope needs smaller PRDs or tickets. A single small change can go straight to Development once authorized.

During Development, read the approved scope and its linked decisions. A scoped fix or patch that restores agreed behavior can proceed with authorization. If it changes an agreed behavior, definition, or decision, return to Discuss before implementing that change.

For direct Development without a ticket, when a build plan is useful, use the same [implementation plan format](../trailweave-executor/references/implementation-plan.md#write-the-plan) under `artifacts/work/<feature_domain>/implementation/<feature>-plan.md`. Use the PRD's feature slug and confirm the path is free or already belongs to that scope. The PRD remains the approved scope.

After saving or updating durable artifacts, [mirror them to SiYuan](../trailweave-plan/references/siyuan-artifacts.md) before handing off or yielding. Include proposed and approved PRDs, decisions, glossary updates, and direct Development records saved in this stage.
