/**
 * Copy canonical static pages from docs/ into public/ for Vercel deploy.
 * Edit docs/privacy.html, docs/support.html, and docs/terms.html only — not copies in public/.
 */
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pages = ['privacy.html', 'support.html', 'terms.html'];

mkdirSync(join(root, 'public'), { recursive: true });

for (const name of pages) {
  copyFileSync(join(root, 'docs', name), join(root, 'public', name));
}

console.log(`Copied ${pages.length} static page(s) from docs/ to public/`);