# extensions/components

A packaging of the docs site of `@agentage/components` (`dev/` at the repo root) as an agentage
extension with one `pages` part. **This repo does not release it, and nothing installs from it.**

The live site [components.agentage.io](https://components.agentage.io) is the extension
`components` of the repo [`agentage/web`](https://github.com/agentage/web/tree/master/extensions/components).
That extension takes its pages from the npm export `@agentage/components/catalog`.

This folder is a leftover. Only its own CI (`.github/workflows/extension-ci.yml`) and Dependabot use
it. The package is private.

## How it is built

- `npm run build` compiles `src/pages`, runs `npm run build:showcase` at the repo root and copies
  `dist-showcase/` into `dist/pages/site/`. Run `npm ci` at the repo root first.
- `src/pages/site.ts` serves that folder with `siteFromDir`. Every page is `noindex` and
  `/robots.txt` disallows all.
- `site.hash` pins the docs site inputs (`dev/` and `src/` at the repo root). After a change there,
  run `npm run site:hash` here and commit `site.hash`; `verify` fails while it is stale.

## Commands

```bash
npm ci                                  # here, after npm ci at the repo root
npm run verify                          # type-check, site.hash, build, tests with coverage
npx agentage extension check            # the kit rules
npx agentage extension up --docker      # the part image behind the gateway on 127.0.0.1:4280
node scripts/smoke.mjs http://127.0.0.1:4280
```
