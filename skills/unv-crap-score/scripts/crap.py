#!/usr/bin/env python3
# /// script
# requires-python = ">=3.9"
# dependencies = ["lizard"]
# ///
"""CRAP score per function: lizard cyclomatic complexity joined with LCOV line coverage.

    uv run crap.py --lcov lcov.info src/

Run from the directory the coverage run used, so relative LCOV paths resolve.
"""

import argparse
import math
import os
import sys
from collections import defaultdict

import lizard


def read_lcov(path):
    """Map each source file's real path to {line: hits}."""
    files = defaultdict(lambda: defaultdict(int))
    current = None
    with open(path, encoding="utf-8", errors="replace") as lcov:
        for record in lcov:
            record = record.strip()
            if record.startswith("SF:"):
                current = files[os.path.realpath(record[3:])]
            elif record.startswith("DA:") and current is not None:
                line, hits = record[3:].split(",")[:2]
                current[int(line)] += int(hits)
            elif record == "end_of_record":
                current = None
    return files


def crap(cc, coverage):
    return cc**2 * (1 - coverage) ** 3 + cc


def fix(cc, score, threshold):
    """What brings a function to the threshold: more coverage, or less complexity."""
    if score <= threshold:
        return "-"
    if cc > threshold:
        return "reduce CC"
    needed = 1 - ((threshold - cc) / cc**2) ** (1 / 3)
    return f"cover >= {math.ceil(needed * 100 - 1e-9)}%"


def die(message):
    print(f"crap: {message}", file=sys.stderr)
    sys.exit(2)


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("paths", nargs="+", help="source files or directories to score")
    parser.add_argument("--lcov", required=True, help="LCOV tracefile from the test run")
    parser.add_argument("--threshold", type=float, default=30, help="CRAP ceiling [default: 30]")
    parser.add_argument("--limit", type=int, default=20, help="rows to print, 0 for all [default: 20]")
    parser.add_argument("-x", "--exclude", action="append", default=[], metavar="GLOB",
                        help="skip paths matching this glob, e.g. '*.test.ts' (repeatable)")
    parser.add_argument("--fail-above", action="store_true",
                        help="exit 1 when any function exceeds the threshold")
    args = parser.parse_args()
    if args.limit < 0:
        parser.error("--limit must be non-negative")
    if not math.isfinite(args.threshold) or args.threshold < 0:
        parser.error("--threshold must be finite and non-negative")

    try:
        covered = read_lcov(args.lcov)
    except (OSError, ValueError) as err:
        die(f"cannot read LCOV {args.lcov}: {err}")

    rows, matched = [], False
    for source in lizard.analyze(args.paths, exclude_pattern=args.exclude):
        hits = covered.get(os.path.realpath(source.filename))
        matched = matched or hits is not None
        for func in source.function_list:
            lines = [n for n in (hits or {}) if func.start_line <= n <= func.end_line]
            # No instrumented lines means no evidence of testing: score it as uncovered.
            coverage = sum(1 for n in lines if hits[n] > 0) / len(lines) if lines else 0.0
            cc = func.cyclomatic_complexity
            rows.append((crap(cc, coverage), cc, coverage if lines else None,
                         func.name, f"{source.filename}:{func.start_line}"))

    if not rows:
        die("no functions found in the given paths")
    if not matched:
        sample = next(iter(covered), "(empty)")
        die(f"no analyzed file appears in {args.lcov} (it lists e.g. {sample}); "
            "run from the directory the coverage run used")

    rows.sort(key=lambda row: (-row[0], row[4]))
    above = [row for row in rows if row[0] > args.threshold]
    shown = rows[: args.limit] if args.limit else rows
    width = max(len(row[3]) for row in shown)

    print(f"{'CRAP':>7}  {'CC':>3}  {'COV':>4}  {'FIX':<13}  {'FUNCTION':<{width}}  LOCATION")
    for score, cc, coverage, name, location in shown:
        cov = "n/a" if coverage is None else f"{coverage:.0%}"
        print(f"{score:>7.1f}  {cc:>3}  {cov:>4}  {fix(cc, score, args.threshold):<13}  "
              f"{name:<{width}}  {location}")

    unknown = sum(1 for row in rows if row[2] is None)
    print(f"\n{len(rows)} functions, {len(above)} above CRAP {args.threshold:g}, "
          f"{unknown} without coverage data (scored as 0%)")
    sys.exit(1 if args.fail_above and above else 0)


if __name__ == "__main__":
    main()
