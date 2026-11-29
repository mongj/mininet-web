set shell := ["bash", "-euo", "pipefail", "-c"]
set working-directory := ".."

[private]
default:
    @just --justfile "{{ justfile() }}" --list web

# Start the Vite dev server (vendors the VM and Pyright assets first)
dev:
    pnpm dev

# Typecheck, vendor assets, build with Vite and verify the output
build:
    pnpm build

# Type-check every TypeScript project (tsc -b)
[positional-arguments]
typecheck *args:
    pnpm typecheck "$@"

# Lint with ESLint (fails on warnings); arguments pass through, for eg. `just web lint --fix`
[positional-arguments]
lint *args:
    pnpm lint "$@"

# Run the unit tests once; arguments pass through to vitest, for eg. `just web test src/vm`
[positional-arguments]
test *args:
    pnpm test "$@"

# Format every file with Prettier
[positional-arguments]
format *args:
    pnpm format "$@"

# Check formatting without writing
[positional-arguments]
format-check *args:
    pnpm format:check "$@"

# Copy v86, Pyright and their licenses from node_modules into public/
prepare-assets:
    pnpm prepare:assets

# Install the husky git hooks
prepare:
    pnpm prepare
