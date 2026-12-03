# site-model/1 — DRAFT IDEA, nothing is decided

A proposal for the owner to edit. **No program produces or reads this yet.**

The idea: one versioned document that describes a whole site, so ProtoProbe, the edge agent, the dashboard and the HMI all read and write the same thing:
- **assets:** site > area > line > machine (ISA-95 style names)
- **devices:** a PLC or gateway and how to reach it (protocol, address; no passwords in the file)
- **tags:** name given by the engineer, device address, data type, scale, unit, role (state / counter / analog)
- **OEE mapping:** which tag is run state, good count, reject count, ideal cycle time
- **provenance:** which commissioning pack or tag-list file a tag came from, and who confirmed it

Open questions: how it relates to `commissioning-pack/1` (extend it or replace it?); how a change is versioned and rolled back; where secrets live (outside the file).
