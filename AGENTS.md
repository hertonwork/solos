# Working in this repository (for agents and people)

solos is a static web server for a single-page app in one Node file, plus the page it serves. No npm
dependencies anywhere — not for running, not for building, not for testing. `npm start` serves, `npm run check`
verifies everything.

## Layout

| Path | What | Edit? |
|---|---|---|
| `lib/solos.js` | the server: `createHandler(options)` and `createServer(options)`. Path safety, MIME, caching, ETags, compression, ranges, SPA fallback, routes, errors. Options and defaults at the top | yes — add a test in the same change |
| `lib/simple-server.js` | the old name of `solos.js`: one line that exports it again, for clones that still import it | no |
| `server.js` | the command (`npm start`, `npx @labs_kai/solos [folder]`): flags (`--port --host --mcp --tools --verbose --help --version`) over env vars (`PORT HOST PUBLIC_DIR MCP TOOLS VERBOSE TLS_KEY TLS_CERT`) over defaults; prints the actual address; shuts down cleanly | yes — `test/cli.test.mjs` runs it as a child process |
| `lib/mcp.js` | the MCP endpoint (`mcp: true` / `MCP=1`): POST /mcp, Streamable HTTP, stateless, both protocol eras (2026-07-28 `server/discover`; 2025-11-25…03-26 `initialize`), four read-only tools that go through the server's own `resolve()` and handler, or the owner's own tools and nothing else (`mcp: { tools }` / `--tools file.mjs`, read by `readTools()`), or both (`server: true` / `--mcp` as well) | yes — add a test in the same change |
| `examples/tools.mjs` | three tools to start from: a DNS check, a whois that finds the email address to write to, a web address turned into a tool. They need the internet, so CI doesn't call them: run them by hand after a change. The page shows them, so `npm run build` too | yes |
| `test/server.test.mjs`, `test/mcp.test.mjs` | `node:test` over a real socket against a temporary `public/`; raw `http` where `fetch()` would hide something (compression, odd URLs); the MCP suite speaks both eras | yes |
| `public/` | what is served. `index.html`, `404.html` and `sw.js` are **built** from `site/`; everything else (manifest, icons, screenshots, robots) is a plain asset | built files: no — `npm run build`. Assets: yes |
| `test/page.test.mjs`, `test/browser.mjs` | the bundled page: every house is asked for real and must answer what the page says it does; then Playwright knocks on the doors, puts the server to sleep and opens a route with the server gone | yes |
| `site/index.html`, `site/404.html` | the page templates: sscss and rotor classes, minim bindings, the state JSON, and `{{slots}}` the build fills | yes |
| `site/street.mjs` | the nine houses (path, name, what solos answers, colors) and the sidewalk | yes, `says` is tested against the server |
| `site/house.mjs` | the rail, the footer, the five drawings and the colors. The same file in minim, sscss, rotor, solos and radar: change it in one, copy it to the others | yes |
| `site/app.js` | the page's own script: the street by day and by night, the meter, the `/api/health` poll, the PWA plumbing (install, update prompt, offline) | yes |
| `site/sw.js` | the service worker template; the build fills `__VERSION__` (a hash of every precached file) and `__PRECACHE__` | yes |
| `scripts/build.mjs` | `site/` → `public/`: fills the slots, inlines minim and `app.js`, writes the sscss and rotor rules each page uses, versions the service worker | yes |
| `scripts/check.mjs` | the whole verification: tests, build (fails in CI when `public/` is stale), preflight, Lighthouse against this server | yes |
| `scripts/vendor.mjs`, `vendor/` | the vendored tools: `minim.min.js` (minim), `sscss.mjs` and `rotor.mjs` (the CSS and motion generators), `preflight.mjs` (the minim page checker). Refresh with `npm run vendor`, which also brings the newest `site/house.mjs` | vendored files: no, refresh them |
| `scripts/shots.mjs`, `scripts/icons.mjs`, `scripts/fireworks.mjs` | manifest screenshots + `preview.jpg`, the icons (the page's sun, in the hat of the cowboy that used to be the icon), and the Lighthouse fireworks GIF (need Playwright, the GIF also `lighthouse` and ImageMagick; dev-only) | yes |
| `package.json` | published as `@labs_kai/solos`: only `lib/`, `server.js`, README and LICENSE ship (16 KB); the `solos` bin is what `npx @labs_kai/solos` runs | yes |
| `.github/workflows/publish.yml`, `scripts/release.mjs` | a push to `main` whose `package.json` version isn't on npm → tests and build check, `npm publish --provenance`, then the tag and GitHub release `vX.Y.Z` (no token: npm trusts this repository and this file name). The script decides what is left to do; `test/release.test.mjs` has the cases | yes |
| `.github/workflows/ci.yml`, `pages.yml` | CI runs `npm run check` on every PR; Pages publishes `public/` to solos.herton.work on every push to `main` | yes |
| `skills/solos/` | the agent skill: how to use this server for a project and how to build and verify a page the way this one was | yes |

## Commands

```sh
npm start               # serve public/ at http://127.0.0.1:2211
npm run dev             # same, verbose, restarts when a file changes
npm test                # the server's tests, and the page's (node:test)
npm run test:browser    # uses the page the way a visitor does (Playwright); BROWSER=firefox or webkit runs it there
npm run build           # site/ → public/ (index.html, 404.html, sw.js)
npm run check           # tests + build + preflight + Lighthouse (if `lighthouse` is on PATH; CHROME_PATH if Chrome isn't found)
npm run check -- --no-lighthouse
npm run cert            # self-signed localhost pair → the next `npm start` is https
npm run mcp             # serve with the MCP endpoint on; then: claude mcp add --transport http solos http://127.0.0.1:2211/mcp
npm run vendor          # refresh vendor/ from the minim, sscss and rotor repositories
npm run shots           # manifest screenshots + preview.jpg (Playwright)
npm run icons           # the app's icons (Playwright)
npm run fireworks       # public/lighthouse.gif (Playwright + lighthouse + ImageMagick)
```

## Rules that keep this project what it is

- **Zero dependencies, everywhere.** `package.json` has no `dependencies` and no `devDependencies`. The build is
  a few vendored files; the tests are `node:test`; Lighthouse and Playwright are optional tools found on the machine,
  never installed by this repository. A change that needs a package needs a different approach.
- **Nothing outside `public/` is ever served.** Every path goes through `resolve()` in `lib/solos.js`, and the
  traversal test lists the ways people try. A new way of naming a file (a new decoding, a new separator) gets a case
  there before it gets a fix.
- **The MCP endpoint is opt-in, and its own tools are read-only.** They reach files only through `resolve()` and
  responses only through the handler, so they never see more than a browser could; none of them writes or executes. What
  the owner's tools do is the owner's choice: they come from the file named on the command line and nowhere else, and an
  agent that gets them gets nothing more unless `--mcp` is there too. One key, not the whole ring.
- **Both protocol eras keep working.** Claude Code speaks 2026-07-28, the TypeScript SDK 1.x speaks 2025-11-25, and the
  2.x client only accepts answers that match the schema to the letter. `test/mcp.test.mjs` covers each. Before a change
  to the endpoint ships, run a real client and the official tests against `node server.js --mcp`:
  `npx @modelcontextprotocol/conformance server --url http://127.0.0.1:2211/mcp --scenario tools-list --spec-version
  2026-07-28`, and the same with `server-stateless`, `http-header-validation` and `caching`. What those report about
  prompts, resources and `test_…` tools is about things solos doesn't have.
- **The server never crashes on input.** A malformed URL is a 400, a missing file a 404, an unexpected error a 500 —
  logged when `VERBOSE`, never thrown out of the handler. The vanishing-file test exists for this.
- **The page is one file, 100 in every Lighthouse category, and the build keeps it so.** No external JS, CSS or fonts;
  initial state pre-rendered in the markup; minim inlined at the end of the body. The page's classes are
  [sscss](https://github.com/hertonwork/sscss) and [rotor](https://github.com/hertonwork/rotor): `scripts/build.mjs`
  writes exactly the rules used and **fails on a class that nothing styles**.
- **The street tells the truth.** Every answer is a real request, and `says` in `site/street.mjs` is checked against the
  server. At night the page follows the same rule as `site/sw.js`: if one changes, change `kept()` in `site/app.js` too.
- **Build before you judge, commit what you built.** Tests and Lighthouse run on `public/`; `npm run check` fails in
  CI when `public/` doesn't match `site/`. Edit `site/`, run `npm run build`, commit both.
- **Caching is by type, not by file.** HTML, `sw.js` and the manifest are `no-cache` so deploys show up at once;
  fingerprinted assets (`name.3f9c2a1b.ext`) are immutable for a year; everything else a day. Don't add per-file rules.
- **Lighthouse measures the real server**, not a file: compression, caching headers and the service worker all count.
  Run it with `npm run check`; the mobile and desktop presets must both be 100 in every category.
- **solos.herton.work is GitHub Pages, not this server.** It serves `public/` statically, so there `/api/health` is a
  404 and the page shows its static-host notes (that is by design — don't "fix" them away). Headers, compression, the
  SPA fallback and the routes are only seen where `npm start` runs; measure those locally with `npm run check`.
- **Releasing.** Raise `version` in `package.json` in a PR (`npm pack --dry-run` shows what ships). Merging it is the
  release: the workflow checks, publishes to npm, then makes the tag and the GitHub release. Don't tag or release by hand.
  A merge that leaves the version alone releases nothing. If a run fails, run it again: it does only what is still
  missing. If npm says a login is needed, the package's trusted publisher on npmjs.com is missing, expired (npm drops one
  that hasn't published within 48 hours) or doesn't allow `npm publish`: link it again.
- Commits are plain; PRs explain what changed and why in the body.

## Using this server for your own app

Replace `public/` with your build (keep `404.html` if you want a styled not-found page) and `npm start`. For a page in
the same style as the bundled one — sscss classes, minim bindings, a generated stylesheet, Lighthouse 100 — use the
skill in `skills/solos/` (`npx skills add hertonwork/solos`), which hands off to the
[minim-page](https://github.com/hertonwork/minim/tree/main/skills/minim-page) and
[sscss](https://github.com/hertonwork/sscss/tree/main/skills/sscss) skills for the page itself.
