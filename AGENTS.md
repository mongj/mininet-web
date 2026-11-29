# Mininet Web

Client-only React 19 + Vite SPA that runs Linux, Mininet and Open vSwitch in a v86 x86 emulator inside a web worker. It ships as Cloudflare Workers static assets: there is no server entrypoint, API, binding or secret, and none should be added without asking. The guest image is the one exception to static assets: it is served from the public R2 bucket `mininet-guest` at `https://storage.mininet.mingjun.dev`. The architecture map is in [README.md](README.md#app-structure); contribution rules are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Setup

- Node >= 22.12 and pnpm (exact version pinned in `packageManager`; pnpm switches to it automatically). Use `pnpm` only, never npm or Yarn. Run package scripts as `pnpm <script>`, except `deploy`, which collides with a pnpm built-in and needs `pnpm run deploy`.
- pnpm skips dependency install scripts unless they are listed under `allowBuilds` in `pnpm-workspace.yaml`. Approve a new one with `pnpm approve-builds <pkg>`.
- `pnpm install --frozen-lockfile`, then `pnpm dev` serves the app locally.

## Verify

| Command             | Runs                                                        | When                                           |
| ------------------- | ----------------------------------------------------------- | ---------------------------------------------- |
| `pnpm verify:fast`  | typecheck, oxlint, Vitest, oxfmt check (under 10 s)         | After each change                              |
| `pnpm verify`       | `verify:fast`, then production build and asset integrity    | Before calling work done; CI runs exactly this |
| `pnpm test:vm`      | Boots the local guest build in v86 under Node (about 1 min) | Changes to `src/vm/`, `guest/` or `public/vm/` |
| `pnpm deploy:check` | Wrangler dry run                                            | Changes to `wrangler.jsonc` or build output    |

Narrow loops: `pnpm test src/vm/9p`, `pnpm lint --fix`, `pnpm format`. `just check` and `just verify` are aliases.

Work is done only when `pnpm verify` passes. Never disable a lint rule, weaken or skip a test, or add `@ts-ignore` to get green; fix the cause or ask.

## Gotchas

- Three TypeScript projects: `tsconfig.app.json` (DOM), `tsconfig.worker.json` (WebWorker) and `tsconfig.node.json` (`vite.config.ts`). Everything reachable from `src/vm/emulator.worker.ts` compiles against WebWorker libs, so it must not use DOM APIs; modules shared with the page compile under both.
- Unit tests live in `__tests__/` next to the code, run in the Node environment (no DOM), and must be named `*.test.ts`; `.test.tsx` is not picked up.
- `public/vm/libv86.mjs`, `public/vm/v86.wasm`, `public/pyright/pyright.worker.js` and the license copies are generated from `node_modules` by `pnpm prepare:assets` and gitignored. Do not edit or commit them.
- The guest image is never committed. `pnpm build:guest` (Docker with `linux/386`) writes it to the gitignored `public/vm/guest/<key>/`, where the key is a hash of the guest inputs (`scripts/guest-key.mjs`). The app fetches `<base>/<key>/…`: `pnpm dev` uses the local build at `/vm/guest/`, and `vite build` uses `https://storage.mininet.mingjun.dev/` (override with `VITE_GUEST_BASE_URL`). CI/CD upload each new key to R2 after `pnpm test:vm` passes. Without a local build, the VM cannot boot in `pnpm dev` and `pnpm test:vm` fails. A new file in `guest/` must be added to `GUEST_INPUTS`. Every static file must stay under 25 MiB.
- UI primitives are shadcn on Base UI (`components.json`, `src/components/ui/`); add them with `pnpm shadcn add <name>`. Import app code through the `@/` alias.
- Dependencies are pinned to exact versions (`saveExact` in `pnpm-workspace.yaml`, so plain `pnpm add` pins); Renovate opens weekly update PRs (`renovate.json`). pnpm (`minimumReleaseAge`) and Renovate both refuse versions published less than 7 days ago; add an entry under `minimumReleaseAgeExclude` only for an urgent fix.
- The husky pre-commit hook runs `pnpm format` on the whole repo and re-stages the staged files.
- Never run `pnpm run deploy`, `pnpm deploy`, `wrangler deploy` or `wrangler login`. Production deploys run only from the `deploy` job in `.github/workflows/cicd.yml`, after its `ci` job passes on a push to `main`.

## Code rules

- Do NOT document architectural decisions in code comments. Put them in the commit message or PR description, or in README.md when they affect users or contributors.
- Write self-documenting code: clear names, small functions, explicit types. Add a comment only when the code cannot be made clear on its own, such as a non-obvious external constraint. Never add comments that restate what the code does.
- Match the surrounding style. oxfmt owns formatting (single quotes, semicolons, sorted Tailwind classes); lint config is in `.oxlintrc.json`, format config in `.oxfmtrc.json`.
- Add or update unit tests for behaviour you change.

## Workflow

- Before starting a large feature (several files, a new subsystem, or more than one commit of work), remind the user that it should be done in a separate git worktree and ask whether they want one, even if they did not mention it. Wait for the answer before writing code. Create it with `just worktree add <branch>` (a sibling checkout `../mininet-web--<branch>` off `origin/main`, with dependencies installed) or `just worktree start <branch>` to carry over uncommitted changes. Run every command from inside the worktree; after the PR merges, `just worktree done` removes it.
- Commits use Conventional Commits with a scope: `feat(explorer): …`, `fix(vm): …`. Common scopes are `editor`, `explorer`, `terminal`, `vm`, `guest`, `ui`, `settings` and `workspace`.
- Always prefer stacked PRs. Make each PR one atomic change that its description fully explains. Put a change that depends on another in its own PR stacked on top, with its base branch set to the PR below it, and name the stack in every description.
- Do not push or open a PR unless the user asks.
- When a change alters commands, layout or conventions, update this file and README.md in the same change.
