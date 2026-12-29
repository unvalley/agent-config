# Toolchain recipes

Run every command from the repository root so that relative paths in the
coverage report resolve; `scripts/crap.py` below stands for the script's path
inside this skill's directory. Coverage reports are build output: write them to
an ignored location and do not commit them.

## Rust: cargo-crap

`cargo-crap` parses the source with `syn`, so its complexity and function
boundaries are accurate for Rust. Prefer it over the bundled script, which
counts every `?` as a branch and can misread signatures such as
`fn f() -> impl Trait<T>`.

```sh
cargo llvm-cov --lcov --output-path target/lcov.info
cargo crap --lcov target/lcov.info --top 20
```

- `--workspace` or `-p <name>` selects workspace members; pass the same
  selection to `cargo llvm-cov`.
- `tests/**`, `benches/**`, and `examples/**` are excluded by default, and
  `#[test]` functions are not scored. Add `--exclude '<glob>'` for generated
  code.
- Without `--lcov`, every function is scored as uncovered. That shows the
  complexity distribution but is not a CRAP run.
- `--fail-above` exits non-zero when any function exceeds `--threshold`.
- To judge a change, save a baseline on the base commit and compare:

  ```sh
  cargo crap --lcov target/lcov.info --format json --output target/crap-base.json
  cargo crap --lcov target/lcov.info --baseline target/crap-base.json --fail-regression
  ```

Both tools install with `cargo install cargo-llvm-cov cargo-crap --locked`.

## Bundled script: scripts/crap.py

For any language lizard parses (TypeScript, JavaScript, Swift, Python, Go,
Kotlin, Java, C, C++, and more), given an LCOV file.

```sh
uv run scripts/crap.py --lcov <lcov> [-x GLOB]... [--threshold 30] [--limit 20] [--fail-above] <paths>...
```

`uv` resolves the script's one dependency on the fly. Without `uv`, install
`lizard` into a virtual environment and run the script with that Python.

- `<paths>` are files or directories. Directories are walked and respect
  `.gitignore`.
- `-x` skips paths by glob. Always exclude tests and generated code, for
  example `-x '*.test.*' -x '*.spec.*' -x '*/generated/*'`.
- Coverage is line coverage over the instrumented lines inside the function's
  line range. `COV` shows `n/a` when the report has no lines for a function,
  and the function is then scored as uncovered. Check whether the file is
  simply missing from the coverage run before treating that as a finding.
- `FIX` shows the coverage the function needs to reach the threshold, or
  `reduce CC` when no amount of coverage can.
- Exit status: 0 on success, 1 with `--fail-above` when a function exceeds the
  threshold, 2 on a usage error. An LCOV file that matches none of the analyzed
  files is an error, since it usually means the wrong working directory.

lizard is a tokenizer, not a compiler front end. Nested closures are reported
as separate functions, and unusual syntax can produce a wrong line range, so
confirm a function at its reported location before acting on its score.

## TypeScript and JavaScript

Produce LCOV with the repository's test runner:

```sh
npx vitest run --coverage --coverage.reporter=lcov     # coverage/lcov.info
npx jest --coverage --coverageReporters=lcov           # coverage/lcov.info
node --test --experimental-test-coverage \
  --test-reporter=lcov --test-reporter-destination=lcov.info
```

Then score the sources:

```sh
uv run scripts/crap.py --lcov coverage/lcov.info -x '*.test.*' -x '*.spec.*' src
```

A file that no test imports is absent from the report unless coverage is
configured to include all sources (`coverage.include` in Vitest,
`collectCoverageFrom` in Jest). The script shows those functions as `n/a`.

## Swift

For a Swift package on macOS:

```sh
swift test --enable-code-coverage
profdata="$(dirname "$(swift test --show-codecov-path)")/default.profdata"
binary="$(find .build -path '*.xctest/Contents/MacOS/*' -type f | head -1)"
xcrun llvm-cov export -format=lcov "$binary" -instr-profile "$profdata" \
  -ignore-filename-regex='\.build|Tests' > .build/lcov.info
uv run scripts/crap.py --lcov .build/lcov.info Sources
```

For an Xcode project, run `xcodebuild test -enableCodeCoverage YES
-derivedDataPath <dir>` and pass `llvm-cov export` the `Coverage.profdata`
under `<dir>/Build/ProfileData` together with the built product binary.

## Other languages

Any tool that writes LCOV works with the bundled script, for example
`coverage lcov` for Python. When a language has a maintained CRAP tool of its
own, such as PHPUnit's built-in report, prefer it and say which tool produced
the numbers.
