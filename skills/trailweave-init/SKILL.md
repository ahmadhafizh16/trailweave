---
name: trailweave-init
description: Use when a project is adopting Trailweave or needs the Trailweave workflow in its AGENTS.md or CLAUDE.md.
---

# Trailweave Init

Set up the project's `AGENTS.md` and `CLAUDE.md` to use the shared Trailweave skills. Use the project the user names, or the current project if none is named. For a Git project, locate its [default-branch control checkout](../trailweave-plan/references/project-board.md#control-checkout) and write at that checkout's root. For a project without Git, use its project root. Ask before writing if the target is unclear. Setup of the instruction files does not initialize Git or create, rename, or switch branches.

## Set up the project

Inspect both root instruction paths before writing. If one is a symlink to the other regular file, edit the regular file once and keep the link. If a path is unreadable, is another kind of symlink, or exists but is not a regular file, report it and stop.

If the starting checkout or a former control checkout has unreconciled instruction changes, preserve them and resolve which text to carry forward before writing the instruction files.

| What you find | What to do |
| --- | --- |
| The file is missing | Create it with the workflow section below. Use a write that cannot overwrite an existing file. |
| The file has neither workflow marker | Append the section. Preserve the existing text and separate it from the section with a blank line if the file is nonempty. |
| The file has one exact copy of the marked section | Leave it unchanged. |
| The file has one exact copy of a previous generated section | Replace only that block with the section below. Also recognize the exact template without the sentence “By default, use a SiYuan notebook named for this project.” and its preceding space. For earlier versions, compare against the exact template with one or more trailing subsections removed in this order: `### SiYuan artifacts`, `### Starting test preference`, `### Superpowers with Trailweave`, `### Default branch and project records`. Remove the preceding blank line with each omitted subsection. |
| The section was edited, or its markers are incomplete or duplicated | Report the issue and ask how to resolve it. |

Existing blocks with the legacy `handrail:workflow` markers may contain Handrail instructions. Preserve those blocks and ask before migrating them; never append a second workflow beside them. Trailweave retains the markers to detect existing installations.

If either file has a section issue or an existing instruction that conflicts with the workflow, such as a requirement to use another planner, resolve it with the user before changing either file. Recheck the state before editing if a file changes during setup.

When adding or upgrading the managed block, fold an exact copy of the `### Superpowers with Trailweave` subsection from outside the markers into the managed block. Preserve the surrounding local text and keep only one copy of the subsection.

Use the user's explicit project choice if given for this setup. Otherwise reuse the project's recorded starting test preference. If none is recorded or the files disagree, ask once before writing. For a new preference, recommend a **business-workflow (feature) test** and offer unit, frontend, or end-to-end tests as alternatives.

Save the agreed choice as `Preferred starting test: <type>` outside the workflow markers in each distinct instruction file, for example `Preferred starting test: business workflow`. Keep one setting per file and preserve the surrounding instructions.

Copy the workflow section verbatim, including its HTML comment markers and excluding the surrounding code fence. Re-read both files after writing and verify that each has one managed block and the same preference. Report which paths were created, updated, or already configured. If an edit fails, report which paths still need setup so a retry can finish.

Include the SiYuan subsection even if the connector has not been set up. The stage that saves artifacts checks availability when it follows the [SiYuan artifact procedure](../trailweave-plan/references/siyuan-artifacts.md).

## Workflow section

```markdown
<!-- handrail:workflow:start -->
## Trailweave workflow

Load the applicable Trailweave skill before starting a stage. Follow its approval and handoff rules.

- Use `trailweave-discuss` when a new feature or substantial change needs agreement on scope or design. Use `trailweave-research` to check facts and `trailweave-prototype` to answer questions with a runnable example, as needed during Discuss.
- Use `trailweave-plan` to break approved scope into smaller PRDs or tickets and publish an approved ticket set.
- Use `trailweave-executor` to implement or resume published tickets with explicit execution authorization. For a small change or scoped fix that qualifies for Discuss's direct Development path, follow that path when authorized.
- Use `trailweave-verifier` to review the exact candidate or record human review, following the user's review choice.

Use another planner or executor skill, agent, or workflow only when the user explicitly requests that alternative for the current work. Use the tools and workers called for by the active Trailweave skill. If a required Trailweave skill is unavailable, report which one is missing and wait for it to be made available or for the user to explicitly choose an alternative.

### Default branch and project records

In Git projects, keep delivered application changes and durable Trailweave records together on the established default branch (`main` or `master`, for example). When initializing Git for a new project with no chosen branch name, use `master`. Keep an existing project's default branch name.

Use one authorized checkout of the default branch for the board, PRDs, tickets, and implementation, review, and handoff records. Build in separate ticket worktrees and use a dedicated branch when staging integration. If records are split across branches, preserve both sets and resolve the split before new coordination writes. Use `trailweave-manager` when you need to identify the control checkout or report what has landed.

When commits are authorized, group durable record updates at publication, run handoff, or delivery. Keep the live records current between those checkpoints. Confirm delivery on the default branch separately from ticket verification or temporary integration. A merge to the default branch and a push each require authorization.

### Superpowers with Trailweave

Check the host's available skills. When the relevant Superpowers skill is available, load it and use its techniques within the current Trailweave stage:

- **Discuss:** Use `brainstorming` to compare approaches and capture the chosen design in the Trailweave PRD. Ask the user to approve that PRD as the design.
- **Plan:** Use Trailweave to draft and publish the approved ticket breakdown. The build plan comes later, in Executor, against the authorized starting revision.
- **Executor:** Use `writing-plans` techniques for code and test steps, then use applicable TDD, debugging, and verification techniques. Save each new ticket plan only at `artifacts/work/<feature_domain>/implementation/<ticket-id>-plan.md`, using the exact ID. Keep claims, actual results, and review in `<ticket-id>.md` beside it.
- **Verifier:** Use review and verification techniques within the review path the user chose. Bind the verdict to the exact candidate. Executor handles any authorized landing.

Use `artifacts/.superpowers/` in the working checkout for Git-ignored temporary Superpowers files. Use explicit helper output paths where supported. Preserve the recorded paths of existing plans and active runs.

The approved PRD and ticket set scope. Trailweave owns stage handoffs, authorizations, dispatch, and status. Availability of another skill does not grant approval or start another workflow. If Superpowers is unavailable, use the same Trailweave stages and paths.

### Starting test preference

Start with the project's `Preferred starting test`, or recommend a business-workflow (feature) test if none is recorded. When that choice does not fit the ticket, propose a more suitable test or verification step. Before starting a ticket, Trailweave Executor confirms that first check and any optional coverage with the user. Record the concrete test cases in the implementation plan. Required acceptance checks stay with the ticket; agreed optional follow-ups go in the plan's TODO list.

### SiYuan artifacts

Save durable Trailweave artifacts in the repository, then follow the active skill's SiYuan artifact procedure. When SiYuan MCP is available, mirror each new or updated artifact as a nested document under a root document named for this project. By default, use a SiYuan notebook named for this project. Use native references to the project and related artifacts and verify the backlinks. Load `write-siyuan` when available. If MCP is not set up or reachable, skip SiYuan writes and continue with the repository copies. Set up the connection later if requested.
<!-- handrail:workflow:end -->
```
