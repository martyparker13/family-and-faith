# Docs folder

Markdown and assets for operators (store listing, device sync, widgets).

## Static pages (privacy, terms & support)

**Canonical HTML:** `privacy.html`, `terms.html`, and `support.html` in this folder.

Vercel serves them from the site root (`/privacy.html`, `/terms.html`, `/support.html`). The
`npm run vercel-build` script copies these files into `public/` before deploy —
do not edit duplicates under `public/` (they are generated and gitignored).

Production site: [https://faithnfamily.vercel.app](https://faithnfamily.vercel.app)

**Homepage:** marketing landing in `public/index.html` (edit store URLs in the
`STORE_LINKS` block at the top of the file; not copied from `docs/`).