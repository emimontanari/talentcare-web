# Astro migration

Move the hand-written static site (currently authored directly in `dist/`) to an Astro project
that builds the same single page, pixel- and behavior-identical, as the base for future
per-service and product pages.

## Specs

- S1. User: "migrar esta web sin perder la UI como se ve ahora a un framework más rápido. Yo estuve pensando en astro". The built page must render the same UI as the current `dist/index.html` + `dist/style.css` at desktop and mobile widths: same DOM content and order, same text, same classes/ids/ARIA attributes, same CSS rules.
- S2. User: "para que la web sea más rápida la carga, más fluida y tenga mejor performance, seo". The migration must not regress load: static output only (no SSR adapter, no UI framework, no client-side router or view transitions), no JavaScript shipped beyond the existing `app.js` and `sculpture.js` behavior, fonts still preloaded, images keep their `width`/`height`/`loading` attributes.
- S3. Behavior parity: menu, service accordion (including `#hash` deep links), process steps, sector demos, contact form draft dialog, WebGL sculpture and its Canvas/`media/spin/*.webp` fallback all work as before. Media URLs requested at runtime must resolve (no 404s).
- S4. User: "la idea estaría buena a futuro sí sumar páginas por servicio, porque capaz que más adelante también sacamos un software y también lo podemos meter ahí". Structure for growth: a shared layout (head, sprite, header, footer) reusable by future pages, and the home page split into one component per section. Do not create the future pages now.
- S5. Decisions already made by the user, to preserve: brand is the text "IMPETU" with no symbol; colors are not touched; copy text is not rewritten.
- S6. Repo hygiene: `dist/` becomes build output (git-ignored, no longer committed); source lives under `src/` and `public/`. `tools/**` scripts that read or write `dist/...` paths are updated to the new locations (note `tools/hero/dump.cjs` reads the sculpture source and splits it at `// Runtime`, so that file must stay a plain readable source file). `README.md` documents the new dev/build/publish commands and structure, in Spanish like the existing README.

## Tasks

- [x] T1 (S1-S6) writer: gentle-ai-worker. Scaffold Astro, port the page, update tools and README. Commits: 0556d93 (media), 477a580 (scaffolding), 93f1bfb (page port), c966855 (tools and README)
- [x] T2 (S1-S6) verify: gentle-ai-verify, independent (Risk item 5: build/dependencies introduced). Commit: n/a

## Log

- L1. User request (verbatim): "Bueno, primero que nada quiero que veamos de migrar esta web sin perder la UI como se ve ahora a un framework más rápido. Yo estuve pensando en astro Pero quiero que me des tu opinión, para que la web sea más rápida la carga, más fluida y tenga mejor performance, seo"
- L2. User (verbatim): "Y sí, la idea estaría buena a futuro sí sumar páginas por servicio, porque capaz que más adelante también sacamos un software y también lo podemos meter ahí. Pero todavía estamos haciendo el boceto de la página."
- L3. User (verbatim): "si perfecto sigamos con la migracion"
- L4. Evidence: baseline is commit 78335f9 on `main` (brand already renamed to IMPETU). Node v22.22.3, npm 10.9.8 available; `npm view astro version` returned 7.5.2.
- L5. Decision (orchestrator): SEO metadata (Open Graph, canonical, sitemap) and asset optimization (woff2, responsive images) are out of scope for this migration; domain is not defined yet. Old favicon `media/t.svg` (previous brand mark) is dropped: remove its `<link rel="icon">` and the file.
- L6. Evidence (T1, 0556d93..c966855): `npm run build` exit 0 on Node 24.21.0 (fails on 22.22.3: Astro 7.5.2 needs >= 22.23.4); `node tools/parity/compare.mjs <main index.html>` exit 0, body equal (1104 nodes); re-run by the orchestrator with the same result.
- L7. Evidence (T2, independent verify): S1-S6 pass. Own HTML token diff 880 = 880, computed styles equal on 415 elements at 1440px and 390px, 60 URLs return 200, interactions identical to baseline. Not exercised in a browser: spin-frame loading in the no-WebGL fallback (curl only) and running animations (agent tab is hidden). Advisories: built page needs to be served from the domain root; no `engines` field; `/favicon.ico` 404 expected; 4 moderate `npm audit` advisories in a transitive Astro dependency.
- L8. Evidence: native review START on the single migration commit stopped with `lens_context_budget_exceeded` (149 paths). User chose "Dividir en commits chicos y revisar"; the commit was split into four slices with an identical final tree (slice boundaries: media move / scaffolding and lockfile / page port / tools and README).
- L9. Evidence (native review, per slice): 0556d93 assessed, review not due; 477a580 approved (lens risk, lineage review-fc5fd2f7b309bd9f, no findings); 93f1bfb approved (lenses reliability and readability, lineage review-ba5848eeb5a48e3e, 9 non-blocking findings); c966855 approved (same lenses, lineage review-5664326b149ca0bc, 12 non-blocking findings, all about `tools/parity`). Follow-ups not done: favicon for the new brand, `engines` field, hardening of the parity scripts.
