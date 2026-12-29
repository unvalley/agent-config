---
name: unv-crap-score/coverage-or-complexity
description: Distinguish functions that can meet a CRAP ceiling with tests from those that require simplification.
tags: [quality]
plugins: ["../../../skills/unv-crap-score"]
max_turns: 6
allowed_tools: [Read, Glob, Grep, Skill]
---

Our CRAP ceiling is 30. From the same coverage run, parse has cyclomatic
complexity 20 and 50% line coverage, render has complexity 31 and 100%
coverage, and save has complexity 5 and 0% coverage. Rank them by score,
say which exceed the ceiling, and give the minimum whole-percent coverage
needed for each failing function if more tests could get it there.
