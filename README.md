# Trailweave

**A practical workflow for building software with coding agents, while keeping people in control of the decisions.**

Trailweave is a collection of agent skills that helps a team move from an idea to a reviewed change. Each skill describes a stage of the work, the information to carry forward, and the decisions that need a person's approval.

```text
Discuss ──> Plan ──> Execute ──> Verify
   │                    │
   └── Research         └── Human or agent review
   └── Prototype
```

Use the full workflow for work that needs coordination, or start with the skill that fits the task. Trailweave records decisions and progress in the project being built, so they can be revisited across sessions.

## Why Trailweave?

Coding agents can produce a change quickly, but a useful handoff still needs agreed scope, a clear way to check the work, and a record of what was reviewed. Trailweave makes those boundaries explicit:

- Agree on the problem and intended behavior before breaking work into tickets.
- Separate approving a plan from authorizing implementation.
- Track work and its dependencies in the project, with an optional visual board.
- Review the exact candidate and keep verification evidence with the work.
- Keep control of integrations and pushes with the person directing the work.

Trailweave is a set of instructions for an agent, not a hosted service or a replacement for your Git provider, test suite, or issue tracker. The host agent needs access to the tools required by the task.

## Skills

| Skill | When to use it |
| --- | --- |
| [Init](skills/trailweave-init/SKILL.md) | Set up the Trailweave workflow in a project's `AGENTS.md` and `CLAUDE.md`. |
| [Manager](skills/trailweave-manager/SKILL.md) | Check project status or route a requested action to the right stage. |
| [Discuss](skills/trailweave-discuss/SKILL.md) | Agree on the scope and design of a feature or substantial change. |
| [Research](skills/trailweave-research/SKILL.md) | Check a fact against sources before making a decision. |
| [Prototype](skills/trailweave-prototype/SKILL.md) | Build a small demonstration to answer a design or behavior question. |
| [Plan](skills/trailweave-plan/SKILL.md) | Break approved scope into reviewable tickets and publish an approved set. |
| [Executor](skills/trailweave-executor/SKILL.md) | Implement authorized tickets, coordinate work, and hand candidates to review. |
| [Verifier](skills/trailweave-verifier/SKILL.md) | Review an exact ticket candidate or record a person's review decision. |

Each skill has a `SKILL.md` entry point. Keep the skill directories together so their relative links continue to work.

## Install

Run the installer from your project:

```sh
npx trailweave
```

The installer uses the `skills` CLI and installs from the latest default branch of the Trailweave GitHub repository. It requires Node.js 22.20 or later. Choose all Trailweave skills so links between them work.

For a noninteractive project install for OpenCode:

```sh
npx trailweave --agent opencode --skill '*' --yes
```

Use `npx trailweave --global` for a user-level install, or `npx trailweave --help` for more options. Restart your agent session if it loads skills only at startup.

You can also use the skills installer directly:

```sh
npx skills add ahmadhafizh16/trailweave
```

If a project already uses the former Handrail workflow, Trailweave Init preserves its existing managed block and asks before migrating it. The shared coordination lock keeps its legacy name so old and new installations cannot write project records concurrently.

## Start in a project

1. Open the project you want to work on in your coding agent.
2. Ask the agent to use **Trailweave Init** to set up the project instructions.
3. Describe a feature or substantial change and ask to use **Trailweave Discuss**. Review and approve the resulting scope.
4. Ask **Trailweave Plan** to propose tickets if the work needs them. Review the ticket drafts and publication destination before they are published.
5. Authorize **Trailweave Executor** to work on specific tickets or an identified set. Choose whether you or Trailweave Verifier will review the candidates.
6. Review the result and authorize any landing or push separately.

For example:

```text
Use Trailweave Init to set up this project.
```

```text
Use Trailweave Discuss to help me scope an account registration feature.
```

```text
Use Trailweave Manager to show me what is in progress and what is blocked.
```

How to invoke a skill depends on your agent.

## Where project records go

Trailweave's skills describe records created in the **project you are working on**, not in this skill repository. Depending on the work, those can include a glossary, architectural decisions, PRDs, tickets, implementation notes, and review evidence under `artifacts/`.

For ticketed work, Plan can create a local board using its bundled HTML template and a `board.json` file. The board displays project records; the relevant skill describes how status is maintained. Tracker integration depends on the tools and configuration available in your environment.

When SiYuan MCP is available, the skills can also mirror durable records there. The repository copies and the configured status source remain authoritative. SiYuan is optional; an unavailable connection does not block local work.

## Working with other skills

Trailweave can use relevant Superpowers techniques within its stages when those skills are available. Trailweave still owns the stage handoffs, approval boundaries, and ticket status. Read [Init](skills/trailweave-init/SKILL.md) for the project instruction template and [Executor](skills/trailweave-executor/SKILL.md) for execution and review details.

## Repository layout

```text
skills/
  trailweave-discuss/
  trailweave-executor/     # Includes language and coordination references
  trailweave-init/
  trailweave-manager/
  trailweave-plan/         # Includes the local board template
  trailweave-prototype/
  trailweave-research/
  trailweave-verifier/
```

Start with the relevant skill's `SKILL.md`; its links lead to the supporting guidance.
