# How to change a contract safely

**Small, compatible change** (an added optional field):
1. Edit `contracts/<name>/<n>/fixture.json` and its `README.md` in a branch here.
2. `npm run pin`, then `node scripts/check.js` and `npm test`.
3. Add an entry to `docs/CHANGELOG.md`: what changed, which consumers must update, how to roll back.
4. In each consumer repo (see `consumers.json`): copy the fixture over the old copy, update the code that produces or reads it, run its tests, open its PR. Merge here first, the others right after.
5. Run `node scripts/check-consumer.js protoprobe=<path> industrial-backend=<path>`: everything must say `same`.

**Breaking change** (a field removed or its meaning changed): make a new folder `contracts/<name>/<n+1>/`, keep the old one until every consumer reads the new one, then remove the old folder in its own PR.

**Never** edit a consumer's copy of a fixture alone: the check will say `DIFFERENT`, and the next person will not know which is right.
