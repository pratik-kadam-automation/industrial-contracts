# lease/1

The signed lease that says how long a field kit or an on-prem agent may work. The fixture is signed by a TEST key only.

- **Made by:** the dashboard backend (`licence.js`)
- **Read by:** ProtoProbe, the edge agent, the HMI (offline check)
- **Sample (`fixture.json`):** a TEST key whose private half was discarded. It is the golden file: each repo's tests read an identical copy (`consumers.json`).
- **Rules:** do not edit `fixture.json` here without re-pinning and changing every consumer in the same round (`docs/HOW-TO-CHANGE.md`). A breaking change is a new version folder.
- **Field meanings:** see the producer's code and docs for now; filling this section field by field is open work.
