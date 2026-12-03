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

const { validateSiteModel } = require('../scripts/siteModel');
const siteFixture = () => JSON.parse(fs.readFileSync(path.join(ROOT, 'contracts', 'site-model', '1', 'fixture.json'), 'utf8'));

test('site-model/1: the fixture is valid, and every rule catches its violation', () => {
    assert.deepStrictEqual(validateSiteModel(siteFixture()), []);
    const bad = (mut) => { const m = siteFixture(); mut(m); return validateSiteModel(m).join(' | '); };
    assert.match(bad((m) => { m.read_only = false; }), /read_only must be true/);
    assert.match(bad((m) => { m.devices[0].password = 'x'; }), /named like a secret/);
    assert.match(bad((m) => { m.devices[0].credentials_ref = 'vault:plc1'; }), /^$/);                 // a *_ref name is allowed
    assert.match(bad((m) => { m.machines[0].tags[0].writable = true; }), /write fields do not exist/);
    assert.match(bad((m) => { m.machines[0].device = 'nope'; }), /device nope does not exist/);
    assert.match(bad((m) => { m.machines[0].asset = 'line-1'; }), /must be at level machine/);
    assert.match(bad((m) => { m.assets[1].parent = 'asset-ccm-1'; }), /cannot sit under a machine/);
    assert.match(bad((m) => { m.assets[2].id = 'area-casting'; }), /duplicated/);
    assert.match(bad((m) => { m.machines[0].tags[1].name = 'Casting_Speed'; }), /name missing or duplicated/);
    assert.match(bad((m) => { m.machines[0].tags[0].datatype = 'banana'; }), /datatype must be one of/);
    assert.match(bad((m) => { m.oee[0].good_count_tag = 'Casting_Speed'; }), /must have role counter/);
    assert.match(bad((m) => { m.oee[0].run_state_tag = 'Missing'; }), /is not a tag of that machine/);
    assert.match(bad((m) => { m.oee[0].ideal_cycle_s = 0; }), /above 0/);
    assert.match(bad((m) => { m.revision = 0; }), /revision must be/);
});

const { validateScreen } = require('../scripts/screen');
const screenFixture = () => JSON.parse(fs.readFileSync(path.join(ROOT, 'contracts', 'screen', '1', 'fixture.json'), 'utf8'));

test('screen/1: the fixture is valid against the site model, and every rule catches its violation', () => {
    const model = siteFixture();
    assert.deepStrictEqual(validateScreen(screenFixture(), model), []);
    const bad = (mut, withModel = true) => { const s = screenFixture(); mut(s); return validateScreen(s, withModel ? model : undefined).join(' | '); };
    const w = (s, id) => s.widgets.find((x) => x.id === id);
    assert.match(bad((s) => { s.read_only = false; }), /read_only must be true/);
    assert.match(bad((s) => { w(s, 'run').options.onclick = 'x'; }), /does not exist in a screen/);
    assert.match(bad((s) => { w(s, 'run').write = true; }), /does not exist in a screen/);
    assert.match(bad((s) => { w(s, 'run').kind = 'button'; }), /kind must be one of/);
    assert.match(bad((s) => { w(s, 'speed').x = 1200; }), /does not fit on the canvas/);
    assert.match(bad((s) => { w(s, 'speed').bind.tag = 'Nope'; }), /is not a tag of machine/);
    assert.match(bad((s) => { w(s, 'speed').bind.machine_id = 'MC_X'; }), /not in the site model/);
    assert.match(bad((s) => { w(s, 'speed').bind.tag = 'Run_State'; }), /is not numeric/);
    assert.match(bad((s) => { w(s, 'run').bind.tag = 'Mould_Level'; }), /needs a tag with role state/);
    assert.match(bad((s) => { w(s, 'speed').options.min = 9; }), /min below options.max/);
    assert.match(bad((s) => { w(s, 'run').options.states[0].colour = '#ff0000'; }), /colour token/);
    assert.match(bad((s) => { w(s, 'trend').options.window_s = 5; }), /window_s must be 10 to 86400/);
    assert.match(bad((s) => { w(s, 'trend').series = []; }), /needs 1 to 4 series/);
    assert.match(bad((s) => { w(s, 'title').options.text = ''; }), /needs options.text/);
    assert.match(bad((s) => { s.widgets[1].id = 'title'; }), /duplicated/);
    assert.match(bad((s) => { s.site_model_revision = 9; }), /newer than the site model/);
    assert.match(bad((s) => { s.widgets = s.widgets.filter((x) => x.id !== 'oee'); s.widgets.push({ id: 'oee', kind: 'oee_tile', x: 0, y: 0, w: 100, h: 100, bind: { machine_id: 'MC_CCM_001' } }); model.oee = []; }), /has no OEE mapping/);
    assert.strictEqual(bad((s) => { w(s, 'speed').bind.tag = 'Nope'; }, false), '');   // without a model only the structure is checked
});
