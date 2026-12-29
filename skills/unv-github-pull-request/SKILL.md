---
name: unv-github-pull-request
description: Draft, review, create, or update GitHub pull request titles and bodies from the full diff and repository template. Use gh for PR operations. For commit messages use unv-git-commits.
---

# GitHub pull requests

## Inspect

Read the complete base-to-head diff and branch commits. For an existing PR,
use `gh pr view` and `gh pr diff`. Check a recent PR for language and title
conventions unless the user specifies them. Look in the root, `.github/`,
and `docs/` for `PULL_REQUEST_TEMPLATE.md` or a template directory.

## Draft

- Summarize the change in at most 72 characters, without a final period.
  Use Conventional Commit syntax only where the repository expects it.
- Keep template headings verbatim and in order. Mark inapplicable sections
  `N/A`. Add no headings, including when there is no template.
- Use one terse bullet per change. Group mechanical edits. Add a line or
  two of context only when needed, and write paragraphs only if requested.
- Use imperative English (`Add retry on login failure`) or Japanese 体言止め
  (`ログイン失敗時のリトライ処理を追加`) for titles and bullets. Avoid ですます調.
- Verify claims against the diff and actual checks. Preserve untouched
  sections when updating a PR.

## Publish only when requested

A copy request ends with the draft. Push only when asked to push or open
the PR. For creation, confirm the remote branch matches local HEAD and
use the default base unless specified. Add `--draft` only on request.

Write the body to a file. Run the appropriate command and report the URL
and whether the PR was created or updated.

```sh
gh pr create --base <base> --title <title> --body-file <file>
gh pr edit <pr> --title <title> --body-file <file>
```
