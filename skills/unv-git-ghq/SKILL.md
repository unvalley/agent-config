---
name: unv-git-ghq
description: Create or reconcile a GitHub repository and its local checkout under the ghq root. Use when setting up a GitHub repo with ghq or recovering a partial setup.
---

# GitHub repository with ghq

## Resolve and inspect

- For a preview, stop after inspection. Only create a repository on request.
- Check `git`, `gh`, `ghq`, and `gh auth status`. Default to the owner from
  `gh api user --jq .login` and private visibility. Honor explicit choices.
- Preserve supplied names. If deriving a name from a concept, state the
  lowercase hyphenated name. Ask if no name can be determined. Validate
  owner and name as single path components before use. Never use `eval`.
- Set `REPO_REF` to `OWNER/REPOSITORY` and `REPO_PATH` to
  `$(ghq root)/github.com/$REPO_REF`.
- Run `gh repo view "$REPO_REF" --json nameWithOwner,url,visibility`.
  Only confirmed absence permits creation. Stop on ambiguous access,
  authentication, network, host, or rate-limit failures.
- An existing path must be the expected Git worktree with a matching
  GitHub origin (SSH or HTTPS). Stop on conflicts without changing either side.

## Reconcile

| GitHub | Local path | Action |
| --- | --- | --- |
| Absent | Absent | Create and clone |
| Present | Absent | Clone |
| Present | Matching | Verify both |
| Absent | Matching | Ask whether to publish the existing checkout |

State the owner/name, visibility, and path before writing. An explicit
creation request covers the defaults. Add only requested initialization
flags and substitute the requested visibility. Run only the actions needed.

```sh
gh repo create "$REPO_REF" --private
ghq get "https://github.com/${REPO_REF}.git"
```

If creation races another actor, recheck ownership before reuse. If cloning
fails, keep the remote and report its URL, the error, and the retry command.

## Verify before scaffolding

```sh
gh repo view "$REPO_REF" --json nameWithOwner,url,visibility
ghq list --full-path --exact "$REPO_REF"
git -C "$REPO_PATH" remote get-url origin
git -C "$REPO_PATH" status --short --branch
```

Check that ghq resolves to the expected path and origin matches GitHub.
Report what was created or reused, visibility, URL, absolute path, and any
omitted initialization. Scaffold only if requested and inside this checkout.
