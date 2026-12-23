// Puts a fingerprint of each stylesheet and script into index.html, for example site.css?v=1a2b3c4d.
// Browsers keep those files for hours, so without it a visitor can get new HTML with old styles.
// Run `node tools/stamp.mjs` after changing any css or js file. `--check` only reports.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url), page = new URL('index.html', root);
const before = readFileSync(page, 'utf8');
const after = before.replace(/((?:css|js|vendor)\/[\w./-]+\.(?:css|js))\?v=\w*/g, (_, file) =>
  `${file}?v=${createHash('sha256').update(readFileSync(new URL(file, root))).digest('hex').slice(0, 8)}`);
if (after === before) console.log('index.html is up to date');
else if (process.argv.includes('--check')) { console.error('index.html is out of date: run node tools/stamp.mjs'); process.exit(1); }
else { writeFileSync(page, after); console.log('index.html updated'); }
