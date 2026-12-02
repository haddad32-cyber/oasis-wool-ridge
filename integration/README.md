# Wool Ridge site integration

Pre-publication inspection on 2026-12-01. Independent working repository name `haddad32-cyber/oasis-wool-ridge`, product path `/products/wool-ridge/`. The scoped public GitHub search found no matching repository. The live product route returned 404 and the live catalog had zero Wool Ridge entries. The name is provisional and availability can change.

The site repository’s README asks for independent species projects and an entry in `animal-monitoring/index.html`. The source page exists, although the live `/animal-monitoring/` path resolved to the homepage during inspection. That patch alone does not add a homepage product. The live catalogue already listed Drumline and PivotEye once each. Drumline's Worker source intercepts the two exact shared paths below. PivotEye supplies a useful convention for an offline demo and for distinguishing simulated observations from field calibration. Its native circular pass geometry requires a separate spatial-support check here.

## Original integration plan

1. Inspect the project locally. After separate publication authorization, create the intended project repository and verify its public GitHub URL. If renamed, update the site patch before merging. The proposed GitHub target is intentionally confined to the staged integration.
2. Serve the contents of this project's `website/products/wool-ridge/` at the matching directory path, including all nested files. A static origin or a product-specific assets route scoped to `/products/wool-ridge/*` works. Verify the trailing-slash route, kit templates and CSV downloads before advertising the product.
3. From the website repository root run `git apply --check /path/to/site-index.patch`. The patch adds one paragraph and the relative product and future repository links to the species-project index. Restore that page’s production route separately if the redirect persists.
4. From the Drumline repository root run `git apply --check /path/to/catalog-worker.patch`. The patch extends the existing owner of `/data/products.json` and `/assets/js/home.js`. It passes through the upstream catalog, preserves earlier products and checks for either the Wool Ridge ID or its route before appending. The visual uses the strip’s own cutaway asset. Use only after confirming the deployed Worker still owns those routes. If ownership has moved, port the single entry to the verified owner.
5. In a preview deployment request both shared URLs, verify that each of Drumline, PivotEye and Wool Ridge occurs once, view all three home cards, then follow their product links. Repeating the check with an upstream catalog already containing Wool Ridge should leave its count at one. A patch apply check proves source compatibility only. Production Worker bindings, routing and cache behavior need an authorized deployment check.

Both patches passed local checks before publication. The dedicated product Worker uses the root wrangler.json. The shared catalog change is in [Drumline commit 6fac6f7](https://github.com/haddad32-cyber/oasis-drumline/commit/6fac6f7), and the repository index is in [website commit 6ba4b15](https://github.com/haddad32-cyber/oasisagritech-website/commit/6ba4b15).

[Oasis website source](https://github.com/haddad32-cyber/oasisagritech-website) · [Drumline page source](https://github.com/haddad32-cyber/oasis-drumline/blob/main/website/products/drumline/index.html) · [Drumline Worker](https://github.com/haddad32-cyber/oasis-drumline/blob/main/website/worker/src/index.js) · [PivotEye](https://github.com/haddad32-cyber/oasis-pivoteye)

A local Worker simulation applied the catalog and visual transformations twice. Drumline, PivotEye and Wool Ridge each appeared once, and each injected visual appeared once.
