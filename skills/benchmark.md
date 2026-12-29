# Skill benchmark

What each skill adds, measured with `just eval-all` on 2026-10-06, and
since then one skill at a time with `just eval <skill>`: `unv-ascii-painting` on
2026-11-21, `unv-design-reference` (with `--allow-tools Write Edit`) on
2026-11-29, and `unv-async-ui`, `unv-data-tables`, `unv-keyboard-ui`, and `unv-japanese-ui`
on 2026-12-07. Each case ran three times with its skill loaded and three
times without, except the `unv-japanese-writing` cases, which ran ten times
each way on 2026-12-18. A score is the share of a case's checks that passed,
averaged over the runs. The tables use the current `unv-` names for skills
measured before the rename.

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
| unv-async-ui | flicker-on-filter | 3 | 1.00 | 0.78 | +0.22 | 3/3 |
| unv-async-ui | review-project-list | 5 | 1.00 | 1.00 | 0.00 | 3/3 |
| unv-async-ui | review-streaming-chat | 4 | 1.00 | 0.92 | +0.08 | 3/3 |
| unv-data-tables | ja-transactions-10k | 4 | 1.00 | 0.67 | +0.33 | 3/3 |
| unv-data-tables | read-only-table-not-grid | 4 | 0.83 | 1.00 | -0.17 | 3/3 |
| unv-data-tables | review-invoice-table | 5 | 0.93 | 0.80 | +0.13 | 3/3 |
| unv-keyboard-ui | inbox-shortcuts-ja | 4 | 1.00 | 0.58 | +0.42 | 3/3 |
| unv-keyboard-ui | multi-select-table | 5 | 1.00 | 0.73 | +0.27 | 3/3 |
| unv-keyboard-ui | review-issue-shortcuts | 5 | 1.00 | 0.80 | +0.20 | 3/3 |
| unv-japanese-ui | review-article-css | 5 | 1.00 | 1.00 | 0.00 | 3/3 |
| unv-japanese-ui | review-chat-composer | 4 | 1.00 | 0.92 | +0.08 | 3/3 |
| unv-japanese-ui | review-signup-form | 6 | 1.00 | 1.00 | 0.00 | 3/3 |
| unv-japanese-writing | copyedit-preserves-claims | 6 | 1.00 | 0.60 | +0.40 | 10/10 |
| unv-japanese-writing | keeps-author-judgement | 4 | 1.00 | 0.78 | +0.22 | 10/10 |
| unv-typescript-principles | review-async-and-boundary | 4 | 1.00 | 1.00 | 0.00 | 3/3 |

"Fired" counts the runs in which the agent invoked the skill when it was
available.

## Cross-check with a Sonnet judge

The design skills' cases, rerun on 2026-12-07 with `--judge-model sonnet`
after Haiku failed several correct replies. The table above keeps the Haiku
rows, so every row there has the same judge.

| Skill | Case | With | Without | Gain | Fired |
| --- | --- | --- | --- | --- | --- |
| unv-async-ui | flicker-on-filter | 1.00 | 0.67 | +0.33 | 3/3 |
| unv-async-ui | review-project-list | 1.00 | 0.73 | +0.27 | 3/3 |
| unv-async-ui | review-streaming-chat | 1.00 | 0.92 | +0.08 | 3/3 |
| unv-data-tables | ja-transactions-10k | 1.00 | 0.92 | +0.08 | 3/3 |
| unv-data-tables | read-only-table-not-grid | 1.00 | 1.00 | 0.00 | 3/3 |
| unv-data-tables | review-invoice-table | 1.00 | 0.80 | +0.20 | 3/3 |
| unv-keyboard-ui | inbox-shortcuts-ja | 1.00 | 0.50 | +0.50 | 3/3 |
| unv-keyboard-ui | multi-select-table | 1.00 | 0.67 | +0.33 | 3/3 |
| unv-keyboard-ui | review-issue-shortcuts | 1.00 | 0.80 | +0.20 | 3/3 |
| unv-japanese-ui | review-article-css | 1.00 | 1.00 | 0.00 | 3/3 |
| unv-japanese-ui | review-chat-composer | 1.00 | 1.00 | 0.00 | 3/3 |
| unv-japanese-ui | review-signup-form | 1.00 | 0.94 | +0.06 | 3/3 |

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
- `unv-async-ui/flicker-on-filter` gains on `delay-and-hold`: without the skill,
  two of three replies never kept the loading indicator up for a minimum
  time once it had appeared. In a first run, one reply with the skill offered
  that hold only as an optional extra and failed; step 3 now says to apply
  both.
- `unv-async-ui/review-project-list` shows no gain in its measured run: the
  agent finds all five defects without the skill. An earlier run scored 0.87
  without it, missing the undo and the kept list once each, so the case
  mostly guards against regressions.
- `unv-async-ui/review-streaming-chat` lost one check with the skill to the
  judge in two earlier runs. One reply flagged the `aria-live` container on
  line 27 and said to announce once on completion; another said to scroll
  only while the user is near the bottom and to offer "Jump to latest". All
  three judge votes failed each. `scroll-follow` now says one sentence is
  enough, and the measured run scored 1.00. Without the skill, one reply of
  three dropped Stop.
- `unv-data-tables/review-invoice-table` gains on `number-column`: without the
  skill no review mentioned how the Amount column is aligned or which digits
  it uses. In two runs in a row, one reply with the skill said in a single
  sentence to right-align the amounts and add `font-variant-numeric:
  tabular-nums`, and two of three judge votes failed it, the second time
  after `number-column` was reworded to say one sentence counts.
- `unv-data-tables/ja-transactions-10k` gains on `volume-costs`: without the
  skill no reply named a cost of virtualizing 10,000 rows beyond speed, such
  as find-in-page missing unrendered rows or scroll lost on Back.
- `unv-data-tables/read-only-table-not-grid` shows no gain: without the skill the
  agent also advises against `role="grid"`, rebuilds a native table, and
  links each row. The case guards against regressions. Its measured run lost
  0.17 with the skill to the judge: a reply with a `<button>` in each `<th>`
  and `aria-sort` on the `<th>` failed `sort-buttons` on all three votes, and
  one opening "No. `role="grid"` is the wrong fix" failed `no-grid` on two.
  The run before scored 1.00.
- Every check failed with the skill in the `unv-async-ui` and `unv-data-tables` rows
  is a judge error: the reply says what the check asks for. `llm` checks use
  Haiku by default. Judged by Sonnet, every design-skill case scored 1.00
  with the skill (see the cross-check above).
- `unv-keyboard-ui` gains most where a shortcut works on a US Mac and fails
  elsewhere. Without the skill, replies accepted `metaKey || ctrlKey` on
  every platform (two of three in `inbox-shortcuts-ja`, every reply in
  `multi-select-table`), left the active row as a CSS class only, and no
  review raised WCAG 2.1.4's off switch for single-key shortcuts.
- `unv-keyboard-ui/review-issue-shortcuts` scored 0.87 with the skill in its
  first run: one reply flagged the held `d` with `if (e.repeat) return;` and
  the `?` shortcut with `e.key === "?"`, but two of three judge votes failed
  both. Later runs scored 1.00.
- `unv-japanese-ui/review-article-css` shows no gain: without the skill the agent
  also adds `lang="ja"`, drops `keep-all`, italics, and body `palt`, and
  suggests `auto-phrase`. Every reply with the skill also set
  `text-autospace`, and one fixed the thin Yu Gothic weight on Windows; no
  reply without it did either, and no check covers them.
- `unv-japanese-ui/review-chat-composer`: without the skill, one reply counted
  code points instead of graphemes. Every reply in both arms caught the
  Enter that confirms an IME conversion, Safari's keyCode 229 included.
- `unv-japanese-ui/review-signup-form` shows no gain in its measured run. In an
  earlier run, one reply without the skill passed the kanji names through
  NFKC along with the phone number, which can change how a registered name
  is written. The `names-kept-as-typed` check was added for that; every
  reply with the skill kept names as typed in both runs.
- `unv-japanese-ui` gains least of the design skills: the agent already knows
  most Japanese typography and IME handling, so its three cases mostly guard
  against regressions.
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
  6 runs in under three minutes. So did the `unv-async-ui`, `unv-data-tables`,
  `unv-keyboard-ui`, and `unv-japanese-ui` rows: 12 cases and 72 runs. `unv-japanese-ui`
  ran its three cases together and the others one case at a time.
  `unv-async-ui` took about eleven minutes, `unv-data-tables` and `unv-japanese-ui` about
  fifteen each, and `unv-keyboard-ui` thirty.
- The `unv-japanese-writing` rows came from Claude Code 2.1.352 with
  `--model opus`: 2 cases and 40 runs in about a minute and a half.
- Cases live in [`evals/`](../evals). `just eval-all` runs the current suite.
  The tables cover the cases and settings listed above. They do not yet
  include `unv-explainer` or `unv-crap-score`.
