# site-model/1 (PROPOSED v1)

**One document that describes a whole site**, so ProtoProbe, the edge agent, the dashboard and the HMI can read and write the same thing. **No program produces or reads it yet**; this is the proposal to review.

- **Made by (planned):** the HMI's Configure page and ProtoProbe (an export of what was found).
- **Read by (planned):** the HMI runtime and screens, the edge agent, the dashboard.
- **Sample (`fixture.json`):** synthetic client `acme`, address in the documentation range. Checked by `scripts/siteModel.js`.

## What is in it
| Part | What | Notes |
|---|---|---|
| `schema`, `revision`, `updated_at`, `updated_by` | which format, a whole number that goes up on every saved change, who and when | the history of revisions is kept by the program, not in the file |
| `read_only: true` | required | no tag is ever written to a PLC (rule in every repo) |
| `site` | client, deployment id, name | same ids as in `commissioning-pack/1` |
| `assets` | the tree: `site` > `area` > `line` > `machine` (ISA-95 style), each with `id`, `level`, `name`, `parent` | `area` and `line` may be skipped; a child must sit below its parent's level |
| `devices` | a PLC or gateway and how to reach it: `protocol`, `host`, `port`, `model`, `plc_type` (a key of `plc-catalog/1`), `gateway_id`, `prefix`, `enabled` | **no passwords**: `credentials_ref` only names a secret kept elsewhere |
| `machines` | `machine_id`, `name`, `type`, its `asset`, its `device`, and its `tags` | tags are nested under their machine, like in `commissioning-pack/1` |
| tag | `name`, `address`, `datatype`, `role`, and the optional fields of the pack (`byte_order`, `type`, `unit`, `scale`, `offset`, `min`, `max`, `deadband_pct`, `rollover`, `meaning`, `confidence`) | `role` is one of `state counter setpoint measurement alarm text ignore`; `setpoint` means a setpoint VALUE that is read |
| tag `origin` | where it came from: `{kind: "commissioning-pack", ref, confirmed_points}` or `{kind: "manual", ref}` | the confirmation evidence stays in the pack; the model keeps only the count |
| `oee` | per machine: `run_state_tag` (role state), `good_count_tag` and `reject_count_tag` (role counter), `ideal_cycle_s` | each tag must exist on that machine |

## Decisions made in this proposal (the owner reviews these)
1. **The model extends the pack, it does not replace it.** The pack stays the record of what an engineer found and confirmed (with the evidence); the model is the living configuration. A tag carries an `origin` pointing back at the pack.
2. **Tags are nested under machines**, as in the pack, so the two are easy to convert.
3. **Devices are separate from machines**, so one PLC can serve several machines (the pack has the PLC inside the machine).
4. **No secrets, no writes.** A field named like a password, token or key fails the check (except names ending `_ref`), and so does any field named `write`/`writable`.
5. **`opcua` is allowed as a protocol** although `plc-catalog/1` has no OPC UA type yet; the catalog needs a matching entry before a program uses it.
6. **Datatypes** are the ones ProtoProbe produces plus `float64` and `string`; check against the drivers before a program relies on `float64`.

## Open
Screens (`screen/1`) will refer to tags by `machine_id` + tag `name`. How a revision is stored and rolled back is the program's job, not decided here.
