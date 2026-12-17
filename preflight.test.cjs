const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { join } = require('node:path');
const inspect = require('./preflight.cjs');

test('inventory counts only expected entries and omits config values', t => {
  const root = fs.mkdtempSync(join(require('node:os').tmpdir(), 'mc-test-'));
  t.after(() => fs.rmSync(root, { recursive: true }));
  assert.match(inspect(root), /World folders with level.dat: 0/);
  for (const dir of ['world/region', 'world/playerdata', 'other/DIM-1', 'mods/nested', 'plugins']) {
    fs.mkdirSync(join(root, dir), { recursive: true });
  }
  for (const file of ['world/level.dat', 'other/level.dat', 'mods/a.JAR', 'mods/b.jar.disabled',
    'plugins/p.jar', 'mods/nested/skip.jar', 'server.properties']) fs.writeFileSync(join(root, file), 'PRIVATE_SAMPLE');
  const report = inspect(root);
  for (const line of ['server.properties: present', 'World folders with level.dat: 2',
    '"world" / region, playerdata', '"other" / DIM-1', 'mods: 1 JAR', 'plugins: 1 JAR', '(.jar.disabled): 1']) {
    assert.ok(report.includes(line), line);
  }
  assert.doesNotMatch(report, /PRIVATE_SAMPLE|skip.jar/);
  assert.throws(() => inspect(join(root, 'missing')), { code: 'ENOENT' });
});
