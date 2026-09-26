#!/bin/sh
# One-time setup per clone: registers the PRIVATE-stripping clean filter and the pre-commit hook.
# These live in .git/config, which is never committed, so re-run this after cloning.
set -e
cd "$(git rev-parse --show-toplevel)"

node --version >/dev/null 2>&1 || { echo "setup: node is not on PATH for this shell" >&2; exit 1; }

git config filter.private.clean 'node tools/strip-private.js %f'
git config filter.private.smudge cat
git config filter.private.required true   # a failing/missing filter aborts `git add` instead of committing unstripped
git config core.hooksPath .githooks

echo "PRIVATE filter and pre-commit hook enabled."
