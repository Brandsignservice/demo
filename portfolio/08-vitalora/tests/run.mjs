// Runs every browser walk-through against a running copy of the site (default: the production preview).
//   npm run build && npm run preview      (in one terminal)
//   npm run test:browser                  (in another)
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const base = process.argv[2] ?? 'http://localhost:4180';
const suites = [
  ['site.mjs', base],
  ['site.mjs', base, 'phone'],
  ['portal.desktop.mjs', base],
  ['portal.phone.mjs', base],
  ['a11y.mjs', base],
];
let failed = 0;
for (const [file, ...args] of suites) {
  const run = spawnSync(process.execPath, [path.join(here, file), ...args], { encoding: 'utf8' });
  const lines = (run.stdout + run.stderr).trim().split('\n');
  const fails = lines.filter((l) => l.startsWith('FAIL'));
  const summary = lines.filter((l) => /\d+ passed, \d+ failed/.test(l)).pop() ?? `${file}: did not finish`;
  const noise = lines.filter((l) => /^(console|pageerror|http|requestfailed)/.test(l));
  console.log([summary, ...fails, ...noise].join('\n'));
  if (run.status !== 0 || fails.length || !/ 0 failed/.test(summary) || noise.length) failed++;
}
process.exit(failed ? 1 : 0);
