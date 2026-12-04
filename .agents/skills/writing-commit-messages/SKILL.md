---
name: writing-commit-messages
description: Writes Conventional Commit messages for this repository, including type, scope, body, and trailers. Use when committing staged changes, splitting work into commits, or amending an unpushed commit.
---

# Writing Commit Messages

Every commit in this repository uses [Conventional Commits](https://www.conventionalcommits.org/).

## Format

```
<type>(<scope>): <summary>

<body>

<trailers>
```

- `type` is required; `scope` is optional.
- Separate the summary, body, and trailers with one blank line.
- Write the summary in the imperative mood, lowercase, with no trailing period, at most 72 characters.
- Explain what changed and why in the body, wrapped at 72 characters. Use bullets when a commit touches several areas.
- Put trailers last. Amp adds `Amp-Thread-ID: T-…`; keep it. Add `Co-authored-by:` only for a real co-author.

## Types

| Type | Use for |
| --- | --- |
| `feat` | A user-visible capability |
| `fix` | A bug fix |
| `refactor` | Behavior-preserving restructuring |
| `perf` | A performance improvement |
| `test` | Test-only changes |
| `docs` | Documentation and comments |
| `build` | Cargo, npm, Vite, or devenv build changes |
| `ci` | CI configuration |
| `chore` | Maintenance that fits no other type |

## Scopes

Name the area the commit touches, such as `frontend`, `orb`, `devenv`, `db`, `auth`, `api`, or `queue`. Omit the scope when a change spans the repository.

## Examples

```
feat(auth): add password reset emails
```

```
fix(frontend): keep the sidebar open after a refresh

The sidebar read its state before Inertia hydrated the page, so it
always started closed.
```

```
chore(orb): install devenv before running setup

Amp-Thread-ID: T-01a23f04-d3b2-71f3-964f-d30de9451421
```

A breaking change gets `!` after the type or scope and a `BREAKING CHANGE:` footer:

```
feat(api)!: require a bearer token on /api/posts

BREAKING CHANGE: unauthenticated requests now return 401.
```

Avoid `update stuff`, `fix bug`, `feat: Added compose.yaml`, and `feat: add stuff and fix tests`. The summary names the change, not the files, and one commit holds one logical change.

## Workflow

1. Review the staged diff with `git diff --staged` before writing the message.
2. Check the recent history with `git log -5 --oneline` and match its scope names.
3. Keep refactors separate from behavior changes, and commit related files together.
4. Run the checks that cover the change before committing. For backend work run `cargo test`; for frontend work run `npm run check`.
5. Amend only an unpushed commit. Use `git commit --amend` for the message and `git commit --amend --no-edit` after a fixup.
