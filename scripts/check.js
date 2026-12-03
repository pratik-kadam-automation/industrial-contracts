'use strict';
// check.js — before every PR and in CI: contracts verify, key docs exist, no secret-looking text, nothing client-specific is obvious.
const fs = require('fs');
const path = require('path');
const { ROOT } = require('./lib');
const { verify } = require('./verify');

const problems = [...verify()];
for (const f of ['README.md', 'CLAUDE.md', 'docs/CONTRACTS.md', 'docs/HOW-TO-CHANGE.md', 'consumers.json', 'fixtures.lock.json']) {
    if (!fs.existsSync(path.join(ROOT, f))) problems.push(`missing ${f}`);
}
const SECRET = new RegExp('(-----BEGIN [A-Z ]*PRIVATE KEY|AK' + 'IA[0-9A-Z]{16})');
(function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (['.git', 'node_modules'].includes(e.name)) continue;
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (/\.(js|json|md|yml)$/.test(e.name) && SECRET.test(fs.readFileSync(p, 'utf8'))) problems.push(`secret-looking text in ${path.relative(ROOT, p)}`);
    }
}(ROOT));
if (problems.length) { console.error(problems.map((p) => '  FAIL ' + p).join('\n')); process.exit(1); }
console.log('check passed');
