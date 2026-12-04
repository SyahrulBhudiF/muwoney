---
name: writing-pull-requests
description: Writes well-structured pull request titles and descriptions for this repository, with summary, changes, verification, and risk notes. Use when opening or updating a pull request, or when asked to prepare a PR description.
---

# Writing Pull Requests

A PR title follows the same Conventional Commit format as a commit summary. The description gives a reviewer everything needed to judge the change without reading the diff first.

## Title

Use `<type>(<scope>): <summary>` — imperative, lowercase, no period, at most 72 characters. When the PR contains several commits, name the dominant change.

## Description

```md
## Summary

One or two sentences: what changed and why.

## Changes

- Group bullets by area or behavior, not by file.

## Verification

- `cargo test` — 2 passed
- `npm run check` — formatting, lint, and types pass

## Screenshots

Before and after images or a short recording for UI changes.

## Notes

Migrations, new environment variables, breaking changes, follow-ups, or risks.

Closes #123

Amp-Thread-ID: https://ampcode.com/threads/T-…
```

- The summary answers what and why. The changes answer how, at the level of behavior.
- Verification lists the exact command and its result. List only checks you ran; never claim a check that did not run.
- Call out database migrations, new environment variables, breaking changes, and manual steps a reviewer must take.
- Link issues with `Closes #123` or `Refs #123`. Keep the `Amp-Thread-ID` trailer so the thread shows the PR.
- Update the description when the scope changes. Read the current description before rewriting it, and preserve edits from other people.

## Workflow

1. Review the branch with `git log origin/main..HEAD --oneline` and `git diff --stat origin/main...HEAD`.
2. Run the checks for the areas the PR touches: `cargo test`, `cargo clippy --all-targets`, `cargo fmt --check`, `npm run check`, and `npm run build`.
3. Push the branch, then create the PR with a body file:
   ```sh
   gh pr create --repo chocomaltt/muwoney --base main --head SyahrulBhudiF:amp/setup \
     --title "chore(orb): prepare the repository for Amp orbs" --body-file /tmp/pr.md
   ```
4. Read the created PR back with `gh pr view <number> --repo chocomaltt/muwoney` and check the body renders as intended.

## Repository workflow

The base branch is `main` on `chocomaltt/muwoney`. The Amp GitHub App may not have write access to that repository when the author is an outside contributor, so push the branch to the `SyahrulBhudiF/muwoney` fork and open the PR from the fork to `chocomaltt/muwoney:main`.

Keep a PR focused on one logical change. Split unrelated work into separate PRs or stacked branches, and mention the dependency in the description when one PR builds on another.
