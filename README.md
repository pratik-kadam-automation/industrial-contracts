# industrial-contracts

The data formats that our programs share, kept in ONE place so they cannot drift apart.

| Contract | What it is | Made by | Read by |
|---|---|---|---|
| `commissioning-pack/1` | what an engineer found and confirmed on site (machines, tags, answers) | ProtoProbe | dashboard backend, the HMI |
| `plc-catalog/1` | the PLC types we support, their protocol, port, packages | ProtoProbe | dashboard backend, the HMI |
| `lease/1` | the signed licence lease (the sample uses a TEST key only) | dashboard backend | ProtoProbe, edge agent, the HMI |
| `protoprobe-evidence/1` | the redacted evidence file the AI review reads | ProtoProbe | dashboard backend |

Each contract has `contracts/<name>/<version>/fixture.json` (a synthetic sample, the golden file every repo's tests read) and a `README.md` that says what the fields mean.
`fixtures.lock.json` pins each fixture by SHA-256 so a change cannot be an accident. `consumers.json` says where the other repos keep their copy.

## Commands (Node 22, no packages to install)
    node scripts/check.js                                  # everything CI runs
    npm test                                               # the repo's own tests
    node scripts/check-consumer.js protoprobe=C:\path\protoprobe industrial-backend=C:\path\industrial-backend
                                                           # are the copies in the other repos identical?

Start with [`docs/CONTRACTS.md`](docs/CONTRACTS.md) (what exists, status) and [`docs/HOW-TO-CHANGE.md`](docs/HOW-TO-CHANGE.md) (how to change a format safely). Rules: [`CLAUDE.md`](CLAUDE.md).
