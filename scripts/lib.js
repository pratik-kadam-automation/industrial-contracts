'use strict';
// lib.js — shared helpers: find the fixtures, hash them with line endings normalised, and the per-contract shape checks.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const CONTRACTS = path.join(ROOT, 'contracts');

/** SHA-256 of a file with CRLF turned into LF, so a Windows checkout with autocrlf still matches. */
function hashFile(file) {
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
    return crypto.createHash('sha256').update(text).digest('hex');
}

/** [{ id: 'commissioning-pack/1', file }] for every contracts/<name>/<version>/fixture.json. */
function listContracts(root = CONTRACTS) {
    const out = [];
    for (const name of fs.readdirSync(root).sort()) {
        const dir = path.join(root, name);
        if (!fs.statSync(dir).isDirectory()) continue;
        for (const ver of fs.readdirSync(dir).sort()) {
            const file = path.join(dir, ver, 'fixture.json');
            if (fs.existsSync(file)) out.push({ id: `${name}/${ver}`, file });
        }
    }
    return out;
}

/** What each fixture must look like (a sanity check, not a full schema). Returns a list of problems. */
const { validateSiteModel } = require('./siteModel');
const { validateScreen } = require('./screen');
const SHAPES = {
    'commissioning-pack/1': (d) => (d.schema === 'commissioning-pack/1' ? [] : ['schema must be "commissioning-pack/1"']),
    'plc-catalog/1': (d) => (d.schema === 'plc-catalog/1' && Array.isArray(d.types) ? [] : ['needs schema "plc-catalog/1" and a types list']),
    'lease/1': (d) => (d.test_only === true && d.public_keys && d.leases ? [] : ['a lease fixture must be marked test_only and carry public_keys and leases']),
    'site-model/1': (d) => validateSiteModel(d),
    'screen/1': (d, contracts) => {            // a screen is also checked against the site-model fixture next to it: every binding must resolve
        const f = path.join(contracts, 'site-model', '1', 'fixture.json');
        return validateScreen(d, fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : undefined);
    },
    'protoprobe-evidence/1': (d) => (d.kind === 'protoprobe-evidence' && d.schema === 1 ? [] : ['needs kind "protoprobe-evidence" and schema 1']),
};

function shapeProblems(id, data, contracts = CONTRACTS) {
    const check = SHAPES[id];
    return check ? check(data, contracts) : [`no shape check registered for ${id}`];
}

module.exports = { ROOT, CONTRACTS, hashFile, listContracts, shapeProblems, SHAPES };
