'use strict';
// pin.js — rewrites fixtures.lock.json from the fixtures. Run it ONLY when you meant to change a contract (docs/HOW-TO-CHANGE.md).
const fs = require('fs');
const path = require('path');
const { ROOT, hashFile, listContracts } = require('./lib');

const lock = {};
for (const c of listContracts()) lock[c.id] = hashFile(c.file);
fs.writeFileSync(path.join(ROOT, 'fixtures.lock.json'), JSON.stringify(lock, null, 2) + '\n');
console.log(`pinned ${Object.keys(lock).length} fixtures`);
