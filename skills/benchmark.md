# Skill benchmark

What each skill adds, measured with `just eval-all` on 2026-10-06, for
`unv-ascii-painting` with `just eval unv-ascii-painting` on 2026-11-21, and for
`unv-design-reference` with `just eval unv-design-reference --allow-tools Write Edit`
on 2026-11-29. Each case ran three times with its skill loaded and three
times without, except the `unv-japanese-writing` cases, which ran ten times
each way on 2026-12-18. A score is the share of a case's checks that passed,
averaged over the runs.

## Quality

| Skill | Case | Checks | With | Without | Gain | Fired |
| --- | --- | --- | --- | --- | --- | --- |
| unv-english-writing | tighten-preserves-claims | 5 | 1.00 | 0.80 | +0.20 | 3/3 |
| unv-git-commits | fix-from-diff | 2 | 1.00 | 0.50 | +0.50 | 3/3 |
| unv-git-commits | mixed-diff-split | 2 | 1.00 | 0.50 | +0.50 | 3/3 |
| unv-github-pull-request | fills-template | 3 | 1.00 | 0.67 | +0.33 | 3/3 |
| unv-github-pull-request | japanese-change-list | 4 | 1.00 | 0.67 | +0.33 | 3/3 |
| unv-ascii-painting | cutout-to-html | 3 | 1.00 | 0.56 | +0.44 | 3/3 |
| unv-ascii-painting | described-cat | 3 | 1.00 | 0.44 | +0.56 | 3/3 |
| unv-ascii-painting | garland-blocks | 3 | 1.00 | 0.44 | +0.56 | 3/3 |
| unv-ascii-painting | no-grid-poppy | 3 | 1.00 | 1.00 | 0.00 | 3/3 |
| unv-ascii-painting | painted-sky | 3 | 1.00 | 0.44 | +0.56 | 3/3 |
| unv-ascii-painting | poppy-sparkles-module | 3 | 1.00 | 0.00 | +1.00 | 3/3 |
| unv-ascii-painting | white-lily-garland | 3 | 1.00 | 0.67 | +0.33 | 3/3 |
| unv-design-reference | brief-from-pasted-css | 3 | 1.00 | 0.67 | +0.33 | 3/3 |
| unv-japanese-writing | copyedit-preserves-claims | 6 | 1.00 | 0.60 | +0.40 | 10/10 |
| unv-japanese-writing | keeps-author-judgement | 4 | 1.00 | 0.78 | +0.22 | 10/10 |
| unv-typescript-principles | review-async-and-boundary | 4 | 1.00 | 1.00 | 0.00 | 3/3 |

"Fired" counts the runs in which the agent invoked the skill when it was
available.

## Routing

Routing cases load two sibling skills and check that the right one fires.

| Case | Expected skill fired | Sibling stayed quiet |
| --- | --- | --- |
| unv-git-commits/routes-commit-not-pr | 3/3 | 3/3 |
| unv-github-pull-request/routes-pr-not-commit | 3/3 | 3/3 |

## Findings

- `unv-japanese-writing` appended a note about its edits after the rewrite in one
  of three runs on 2026-10-06, which failed `rewrite-only`. The check passed
  in every run with the skill on 2026-12-18, before and after the skill
  changed.
- `unv-japanese-writing` used to keep an empty conclusion that the agent cuts on
  its own. The source's closing line about careful engineering survived,
  reworded as a lesson or a feeling, in ten of ten runs with the skill and in
  two of ten without it. The old `cuts-formulaic-phrases` regex passed those
  runs because the literal phrase was gone. The skill now says to cut a
  sentence that carries no fact, judgement, or next step instead of rewording
  it, and `cuts-empty-conclusion` checks that: ten of ten.
- `unv-japanese-writing` dropped 自身 from ベンダー自身のベンチマーク in three of ten
  runs, and the agent without the skill dropped it in all ten. With the rule
  to keep words that limit whose claim it is, `keeps-vendor-own` passes ten of
  ten. Scored against the new checks, the skill before these changes reached
  0.78 on `copyedit-preserves-claims`.
- `unv-japanese-writing/keeps-author-judgement` guards the other side of that
  rule: a blunt verdict, an unmeasured impression, and a closing plan stay.
  The skill scored 1.00 on it before and after the change.
- `unv-ascii-painting` was named `image-to-ascii` when its rows were measured.
  After the rename and its new description, one run of each case scored
  1.00 with the skill, which fired every time.
- `unv-ascii-painting/no-grid-poppy` first scored 0.89: the judge failed a
  reply that said in words it had no grid (マス目なし) for not naming
  `--no-grid`. The check now says what counts, and its row is from a rerun
  of that case alone.
- Without `unv-ascii-painting`, no reply about `painted-sky` says how the sky
  reads on a dark page, where its clouds become dim gaps.
- `unv-ascii-painting/no-grid-poppy` only guards against regressions: without
  the skill the agent writes its own converter, which also leaves out the
  grid and saves plain text.
- Without `unv-ascii-painting`, `garland-blocks` replies never said the page
  follows light and dark, and two of three drew the drawing in a way that
  is not text on tiles.
- `unv-design-reference` gains only on `design-brief`: without the skill no reply
  wrote a `DESIGN.md`. Both arms flagged GT Sectra Display as commercial and
  left the reference's wordmark and copy behind, so those two checks only
  guard against regressions.
- `unv-design-reference/brief-from-pasted-css` needs `--allow-tools Write Edit`.
  Without the grant no run can write `DESIGN.md`, and both arms score 0.67.
  The judge reads only the last reply, so `design-brief` checks what the
  reply says about `DESIGN.md`, not the file itself.
- `unv-typescript-principles` shows no gain: the agent finds all three defects
  without the skill, so this case only guards against regressions.
- These skills have no cases yet: `unv-design-principles`, `unv-git-ghq`,
  `unv-github-fix-ci`, `unv-local-first-filesystem`, `unv-release-engineering`,
  `unv-rust-principles`, and `unv-swift-principles`.

## Setup

- Claude Code 2.1.289 running `claude plugin eval` with the Opus model
  (`opus[1m]`); `llm` checks use the default judge model, Haiku.
- 9 cases and 54 runs, finished in about three minutes. The `unv-ascii-painting`
  rows came from Claude Code 2.1.322: 7 cases and 42 runs in about eleven
  minutes. The `unv-design-reference` row came from the same version: 1 case and
  6 runs in under three minutes.
- The `unv-japanese-writing` rows came from Claude Code 2.1.352 with
  `--model opus`: 2 cases and 40 runs in about a minute and a half.
- Cases live in [`evals/`](../evals). `just eval-all` reproduces the tables.
