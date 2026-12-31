// Writes dist/sw.js with a content-based cache version and every built asset.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative, sep } from 'node:path';

const dist = 'dist';
function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const files = walk(dist)
  .map((p) => relative(dist, p).split(sep).join('/'))
  .filter((f) => f !== 'sw.js' && f !== 'index.html' && f !== '_headers' && f !== '_redirects' && !f.endsWith('.map'))
  .sort();

const assets = ['./', ...files.map((f) => './' + f)];
const template = readFileSync('scripts/sw-template.js', 'utf8');
const hash = createHash('sha256');
hash.update(template);
for (const f of files) {
  hash.update(f);
  hash.update(readFileSync(join(dist, f)));
}
const version = hash.digest('hex').slice(0, 10);
const sw = template
  .replace(/__VERSION__/g, version)
  .replace('__ASSETS__', JSON.stringify(assets, null, 2));
writeFileSync(join(dist, 'sw.js'), sw);
console.log(`sw.js written: ${assets.length} precache entries, version ${version}`);
