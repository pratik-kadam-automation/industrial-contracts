// The contracts repo's own checks: pins hold, shapes hold, a changed fixture or a differing consumer copy is caught (on temporary copies, never the real files).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { verify } = require('../scripts/verify');
const { checkConsumers } = require('../scripts/check-consumer');
const { ROOT, hashFile } = require('../scripts/lib');

function copyRepo() {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'contracts-'));
    fs.cpSync(path.join(ROOT, 'contracts'), path.join(d, 'contracts'), { recursive: true });
    for (const f of ['fixtures.lock.json', 'consumers.json']) fs.copyFileSync(path.join(ROOT, f), path.join(d, f));
    return d;
}

test('the real repo verifies clean', () => assert.deepStrictEqual(verify(), []));

test('a fixture edited without re-pinning is reported', () => {
    const d = copyRepo();
    const f = path.join(d, 'contracts', 'commissioning-pack', '1', 'fixture.json');
    const j = JSON.parse(fs.readFileSync(f, 'utf8')); j.created_by = 'someone-else';
    fs.writeFileSync(f, JSON.stringify(j, null, 2));
    assert.match(verify(d).join('\n'), /commissioning-pack\/1: the fixture changed but its pin did not/);
});

test('a fixture with the wrong shape is reported', () => {
    const d = copyRepo();
    fs.writeFileSync(path.join(d, 'contracts', 'lease', '1', 'fixture.json'), JSON.stringify({ leases: {} }));
    assert.match(verify(d).join('\n'), /lease\/1: a lease fixture must be marked test_only/);
});

test('line endings do not matter: a CRLF copy hashes the same', () => {
    const d = copyRepo();
    const f = path.join(d, 'contracts', 'plc-catalog', '1', 'fixture.json');
    const lf = fs.readFileSync(f, 'utf8');
    fs.writeFileSync(f, lf.replace(/\n/g, '\r\n'));
    assert.strictEqual(hashFile(f), hashFile(path.join(ROOT, 'contracts', 'plc-catalog', '1', 'fixture.json')));
    assert.deepStrictEqual(verify(d), []);
});

test('consumer check: same / DIFFERENT / missing / skipped', () => {
    const pp = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-'));
    fs.mkdirSync(path.join(pp, 'tests', 'fixtures'), { recursive: true });
    fs.copyFileSync(path.join(ROOT, 'contracts', 'commissioning-pack', '1', 'fixture.json'), path.join(pp, 'tests', 'fixtures', 'golden-pack.json'));
    fs.writeFileSync(path.join(pp, 'tests', 'fixtures', 'plc-catalog.json'), '{"schema":"plc-catalog/1","types":[]}');
    const by = Object.fromEntries(checkConsumers({ protoprobe: pp }).map((r) => [`${r.id}|${r.repo}`, r.status]));
    assert.strictEqual(by['commissioning-pack/1|protoprobe'], 'same');
    assert.strictEqual(by['plc-catalog/1|protoprobe'], 'DIFFERENT');
    assert.strictEqual(by['lease/1|protoprobe'], 'missing');
    assert.strictEqual(by['lease/1|industrial-backend'], 'skipped');
});
