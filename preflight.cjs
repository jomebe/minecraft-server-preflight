#!/usr/bin/env node
// Read-only inventory for a stopped Java server. No config contents are read.
const { readdirSync } = require('node:fs');
const { join } = require('node:path');

function inspect(root) {
  const folders = [];
  const jars = new Map();
  let disabled = 0;
  const entries = readdirSync(root, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const path = join(root, entry.name);
    if (['mods', 'plugins'].includes(entry.name)) {
      const files = readdirSync(path, { withFileTypes: true }).filter(f => f.isFile());
      disabled += files.filter(f => /\.jar\.disabled$/i.test(f.name)).length;
      jars.set(entry.name, files.filter(f => /\.jar$/i.test(f.name)).length);
    } else {
      const children = readdirSync(path, { withFileTypes: true });
      if (children.some(f => f.name === 'level.dat' && f.isFile())) {
        folders.push([entry.name, ['region', 'playerdata', 'DIM-1', 'DIM1'].filter(name =>
          children.some(f => f.name === name && f.isDirectory()))]);
      }
    }
  }
  const properties = entries.some(f => f.name === 'server.properties' && f.isFile());
  return [
    'Minecraft Java | pre-update inventory',
    'server.properties: ' + (properties ? 'present' : 'not found'),
    'World folders with level.dat: ' + folders.length,
    ...folders.sort(([a], [b]) => a.localeCompare(b)).map(([name, dirs]) =>
      '  ' + JSON.stringify(name) + ' / ' + (dirs.join(', ') || 'no standard subfolders found')),
    ...['mods', 'plugins'].map(name => name + ': ' + (jars.has(name) ? jars.get(name) + (jars.get(name) === 1 ? ' JAR' : ' JARs') : 'folder not found')),
    'Disabled JARs (.jar.disabled): ' + disabled,
    'Check custom paths separately. Test a restore before replacing live files.'
  ].join('\n');
}

if (require.main === module) {
  if (process.argv.length !== 3) {
    console.error('Usage: node preflight.cjs "<server folder>"');
    process.exitCode = 2;
  } else {
    try { console.log(inspect(process.argv[2])); }
    catch (err) {
      console.error('Cannot complete inventory. Check the folder and read permissions. ' + err.code);
      process.exitCode = 1;
    }
  }
}
module.exports = inspect;
