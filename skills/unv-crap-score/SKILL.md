---
name: unv-crap-score
description: Measure and act on CRAP (Change Risk Anti-Patterns) scores, which combine cyclomatic complexity and test coverage per function to find code that is risky to change. Use when the user asks for a CRAP score or report, wants to find complex under-tested functions, decide where tests or refactoring pay off most, check whether a diff or AI-generated change added risky code, or gate changes on a CRAP threshold.
---

# CRAP Score

Rank functions by how risky they are to change: complex code that tests do not
exercise. Use the score to decide where tests or simplification pay off, never
as a number to chase.

```
CRAP(f) = CC(f)^2 * (1 - cov(f))^3 + CC(f)
```

`CC` is cyclomatic complexity; `cov` is the fraction of the function that
automated tests execute, from 0 to 1. Fully covered, the score equals CC;
uncovered, it is CC^2 + CC. The conventional ceiling is 30:

| CC   | Coverage needed to stay at or under 30 |
| ---- | -------------------------------------- |
| 1-5  | none                                   |
| 10   | 42%                                    |
| 15   | 60%                                    |
| 20   | 71%                                    |
| 25   | 80%                                    |
| 30   | 100%                                   |
| 31+  | unreachable; only lower CC helps       |

## Workflow

1. **Scope**: the whole package, or the files a diff touches
   (`git diff --name-only <base>...HEAD`). Exclude tests, generated code, and
   vendored code; they are not what the score is about.
2. **Reuse the repository's setup**: if it already has a CRAP tool, a coverage
   recipe, or a threshold in config or CI, use those. Otherwise read
   [toolchains.md](references/toolchains.md) for the per-language commands. Ask
   before installing a tool the repository does not already use.
3. **Produce fresh coverage** from the test suite the repository normally runs.
   Stale or partial coverage makes every score wrong; never reuse a report of
   unknown age.
4. **Score**: Rust uses `cargo crap`; other languages use the bundled
   `scripts/crap.py`, which joins lizard's complexity with an LCOV file. Stay
   in the repository root and call the script by its path in this skill's
   directory:
   `uv run <skill-dir>/scripts/crap.py --lcov lcov.info -x '*.test.*' src`
5. **Read before judging**: open each function near the top of the report.
   Confirm the function and line range are real, then look at what the
   uncovered branches do.
6. **Respect the requested scope**: a request for a score or a report ends with
   the report. Add tests or refactor only when asked.
7. **Re-measure** after any change with the same commands and report before and
   after. Never claim an improvement without the rerun.

For a diff, the question is whether the change made things worse. Judge the
functions the diff added or modified, compare against the base commit when a
function already existed, and report older debt in untouched functions
separately instead of fixing it.

## Choosing the remedy

- **CC above the ceiling**: tests cannot bring it under. Split the function
  along real responsibilities, and write characterization tests first so the
  split is safe.
- **Moderate CC, low coverage**: add tests that drive the uncovered branches
  and assert on their results. The report's coverage target says how far to go.
- **Already under the ceiling**: leave it alone unless the code is in the diff
  or on a path that changes often.

Prioritize by churn as well as score. A high score in code nobody touches costs
less than a moderate one in a file that changes every week.

## Limits of the metric

- Coverage records execution, not verification. A test that calls a function
  without asserting anything lowers the score and proves nothing, so check the
  assertions of any function that passes narrowly.
- A low score does not mean correct, and a high score does not mean broken.
- Do not game it: no assertion-free tests, no coverage-exclusion pragmas, no
  splitting a function into fragments that only move the branches elsewhere.
- Scores are comparable only within one tool and one coverage run. Tools differ
  on line versus branch coverage, cyclomatic versus cognitive complexity, and
  what counts as a decision point.

## Reporting

State the scope, the coverage command, the tool, the threshold, and what was
excluded. List the worst functions with location, CC, coverage, CRAP, and the
recommended remedy. Say which functions have no coverage data rather than
presenting an assumed 0% as measured.
