'use strict';
// verify.js — every fixture parses, has the right shape, and still matches its pin in fixtures.lock.json.
const fs = require('fs');
const path = require('path');
const { ROOT, hashFile, listContracts, shapeProblems } = require('./lib');

function verify(root = ROOT) {
    const problems = [];
    const lockFile = path.join(root, 'fixtures.lock.json');
    const lock = fs.existsSync(lockFile) ? JSON.parse(fs.readFileSync(lockFile, 'utf8')) : {};
    const seen = new Set();
    for (const c of listContracts(path.join(root, 'contracts'))) {
        seen.add(c.id);
        let data;
        try { data = JSON.parse(fs.readFileSync(c.file, 'utf8')); } catch (e) { problems.push(`${c.id}: not valid JSON (${e.message})`); continue; }
        for (const p of shapeProblems(c.id, data, path.join(root, 'contracts'))) problems.push(`${c.id}: ${p}`);
        if (!lock[c.id]) problems.push(`${c.id}: not pinned (run npm run pin, on purpose)`);
        else if (lock[c.id] !== hashFile(c.file)) problems.push(`${c.id}: the fixture changed but its pin did not (a contract change must be deliberate: docs/HOW-TO-CHANGE.md)`);
    }
    for (const id of Object.keys(lock)) if (!seen.has(id)) problems.push(`${id}: pinned but the fixture is missing`);
    return problems;
}

if (require.main === module) {
    const problems = verify();
    if (problems.length) { console.error(problems.map((p) => '  FAIL ' + p).join('\n')); process.exit(1); }
    console.log('verify passed');
}
module.exports = { verify };
