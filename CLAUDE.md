# Wool Ridge: working notes for Claude

A strip of coarse sheep wool laid on a drip-irrigated potato ridge (two cut patterns: slit strip and
twin bands). The farm question: does it raise saleable potatoes per cubic metre of irrigation water
enough to pay for the wool and the labour? Stage: research prototype, bench test pending. Software
(offline field notebook), fabrication templates, printable sheets and bench/field protocol are ready;
no physical test or partner data yet. All example data is synthetic.

Read `README.md` first, then `integration/README.md` for how the page reaches the site.

## Owner and priorities (all Oasis Agritech projects)

- Owner: Hicham Haddad (GitHub `oasisagritech`). He is not a programmer: explain in plain
  words and lead with what it means on the farm.
- Projects are for Egyptian farms, built cheap and simple first, offline, with no paid cloud services.
  Each product has a live page and build kit on https://oasisagritech.org.
- Ask before anything public or outward: merging or pushing to `main`, deploying, changing GitHub
  settings, buying anything.
- Commit email: `227237375+oasisagritech@users.noreply.github.com`. Never commit the personal email.

## How the live page is served

- Page: https://oasisagritech.org/products/wool-ridge/ comes from this repo's **own** Cloudflare
  Worker `oasis-wool-ridge` (`wrangler.json`, static assets from `website/`, routes
  `oasisagritech.org/products/wool-ridge/*` and `www.`). Deploy = `npx wrangler deploy` from the repo
  root (ask first). The main site (`oasisagritech-site`) has no Wool Ridge copy.
- Homepage card and `products.json` entry: the Drumline overlay Worker
  (`C:\Users\hadda\code\oasis-drumline\website\worker\src\index.js`, `WOOL_RIDGE` object,
  commit 6fac6f7). Change the card text there, not here.
- Species-project index link: `oasisagritech-website` commit 6ba4b15.
- `.html` URLs redirect (307) to the trailing-slash form; that is expected.

## Checks

```powershell
node build-demo.cjs
node --test "tests/*.cjs"
```

Expect 14 passing tests. `build-demo.cjs` rewrites the generated CSVs and default SVG patterns.

## Status log

- 2026-12-02: cloned to this PC. GitHub has only `main`, no PRs or issues, local = GitHub.
  All live files identical to the repo (ignoring line endings). Phone check (375 px): page fits the
  screen, but the "All plot results" table in the Field notebook has 17 columns in a scroll box
  showing about 5 at a time, with no fixed Plot column, so it is hard to read on a phone. The two
  "Paired metric" tables are about 20 px wider than their box, and the printable sheets page is a
  few px wider than a phone.
- 2026-12-02 (local, not deployed): results table fixed for phones. On screen it now shows Plot,
  Cover, Marketable kg/m³ and Margin CU/m² first (`shown` in `app.js`); the Plot column stays
  pinned while swiping; cells stay on one line; tighter cell padding under 720 px so the Paired
  metric tables fit. The downloaded results CSV keeps its original column order.
