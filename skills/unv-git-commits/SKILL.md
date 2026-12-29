---
name: unv-git-commits
description: Write or review Conventional Commit messages from staged changes. Use when asked to commit, draft a commit message, use czg, or prepare changelog-friendly history. For PR titles and bodies use unv-github-pull-request.
---

# Conventional Commits

1. Inspect `git diff --cached` and recent subjects with `git log --oneline`.
   For a requested draft from unstaged work, inspect that diff and state its scope.
2. Keep one change per commit. If the diff mixes unrelated changes, explain
   the split and propose a separate subject for each.
3. Check every claim against the diff. Mention only verified tests, impact,
   and issue relationships. A request for wording alone authorizes no Git writes.

## Subject

Use `type(scope): description` or `type: description` within 72 characters.
Use a short noun for scope and a lowercase imperative with no final period.

| Type | Use |
| --- | --- |
| `feat`, `fix` | New feature (minor), bug fix (patch) |
| `refactor`, `perf` | Behavior-preserving change, performance improvement |
| `docs`, `test` | Documentation only, tests |
| `build`, `ci`, `chore` | Dependencies or build, CI, maintenance outside source and tests |
| `revert` | Undo a commit |

For a breaking change (major), add `!` before the colon (e.g. `feat(api)!:`) or
a `BREAKING CHANGE:` footer. Explain migration when needed.

After a blank line, add a body only if the reason or consequences need
explanation. Wrap near 72 columns. Put known issue references in footers
such as `Refs: #123` or `Closes: #123`.
