'use strict';
// check-consumer.js — is every copy of every fixture, in the repos next to this one, identical to the fixture here?
// Usage: node scripts/check-consumer.js protoprobe=C:\path\protoprobe industrial-backend=C:\path\industrial-backend
// A repo you do not pass is skipped (and said so). Exit 1 if any copy differs or is missing.
const fs = require('fs');
const path = require('path');
const { ROOT, CONTRACTS, hashFile } = require('./lib');

function checkConsumers(repos, root = ROOT) {
    const map = JSON.parse(fs.readFileSync(path.join(root, 'consumers.json'), 'utf8'));
    const results = [];
    for (const [id, copies] of Object.entries(map)) {
        if (id.startsWith('_')) continue;
        const [name, ver] = id.split('/');
        const ours = hashFile(path.join(root, 'contracts', name, ver, 'fixture.json'));
        for (const c of copies) {
            if (!repos[c.repo]) { results.push({ id, repo: c.repo, status: 'skipped' }); continue; }
            const file = path.join(repos[c.repo], c.path);
            if (!fs.existsSync(file)) results.push({ id, repo: c.repo, status: 'missing', file });
            else results.push({ id, repo: c.repo, status: hashFile(file) === ours ? 'same' : 'DIFFERENT', file });
        }
    }
    return results;
}

if (require.main === module) {
    const repos = {};
    for (const a of process.argv.slice(2)) { const i = a.indexOf('='); if (i > 0) repos[a.slice(0, i)] = a.slice(i + 1); }
    if (!Object.keys(repos).length) { console.error('Usage: node scripts/check-consumer.js protoprobe=<path> industrial-backend=<path>'); process.exit(2); }
    const res = checkConsumers(repos);
    for (const r of res) console.log(`${r.status.padEnd(9)} ${r.id.padEnd(24)} ${r.repo}`);
    process.exit(res.some((r) => r.status === 'DIFFERENT' || r.status === 'missing') ? 1 : 0);
}
module.exports = { checkConsumers };
