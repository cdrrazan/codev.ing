// Checks that index.html has current fingerprints, that scripts parse and that every linked local file exists.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const problems = [];
const run = (args, input) => {
  try { execFileSync(process.execPath, args, { cwd: root, input, stdio: ['pipe', 'ignore', 'pipe'] }); }
  catch (e) { problems.push(String(e.stderr).trim()); }
};

run(['tools/stamp.mjs', '--check']);
for (const f of readdirSync(root + 'js')) run(['--input-type=module', '--check'], readFileSync(`${root}js/${f}`));

const guides = folder => readdirSync(root + folder).filter(f => f.endsWith('.md')).map(f => folder + f);
const pages = ['index.html', 'css/site.css', ...guides(''), ...guides('docs/')];
for (const page of pages) {
  const text = readFileSync(root + page, 'utf8'), base = new URL(page, 'file:///');
  for (const [, a, b, c] of text.matchAll(/(?:src|href)="([^"]+)"|\]\(([^)\s]+)\)|url\(([^)]+)\)/g)) {
    const link = a ?? b ?? c;
    if (/^(#|[a-z]+:)/i.test(link)) continue;
    if (!existsSync(root + new URL(link, base).pathname.slice(1))) problems.push(`${page} links to ${link}, which does not exist`);
  }
}

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`All good: ${pages.length} pages checked`);
