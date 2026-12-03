# screen/1 (PROPOSED v1)

**A screen is data, not code.** The HMI editor writes this document and the viewer draws it. **No program produces or reads it yet**; this is the proposal to review. It builds on `site-model/1` (merge that first).

- **Sample (`fixture.json`):** one overview screen for the synthetic machine in the site-model fixture. `scripts/screen.js` checks it, and checks it against that site model.

## What is in it
| Part | What |
|---|---|
| `schema`, `screen_id`, `name`, `revision`, `updated_at`, `updated_by` | identity and version (the history of revisions is kept by the program) |
| `site_model_revision` | the revision of the site model it was built against; it must not be newer than the model it is shown with |
| `read_only: true` | required: a screen only displays values |
| `template` (optional) | `{id, version}` of the standard template it was copied from; the copy is then free to change |
| `canvas` | `width`, `height` in pixels and the editor `grid` |
| `widgets` | a list; each has `id`, `kind`, `x`, `y`, `w`, `h` (whole pixels, inside the canvas), and what it shows |

## Widgets in version 1
| kind | shows | binding | options |
|---|---|---|---|
| `label` | fixed text | none | `text` (required), `size` |
| `value` | one number with its unit | `bind: {machine_id, tag}`, numeric tag | `decimals` 0 to 4 |
| `state_light` | a coloured light and text for a state | `bind`, tag with role `state` or `alarm`, or a bool | `states: [{value, text, colour}]` |
| `gauge` | one number on a scale | `bind`, numeric tag | `min` below `max`, `decimals`, `bands: [{from, to, colour}]` |
| `trend` | up to 4 tags over time | `series: [{machine_id, tag}]` | `window_s` 10 to 86400 |
| `oee_tile` | availability, performance, quality, OEE of a machine | `bind: {machine_id}` (the machine needs an `oee` mapping in the site model) | `show` |

Colours are **tokens** (`ok warn fail off info`), never hex values: the theme decides what they look like.

## Decisions made in this proposal (the owner reviews these)
1. **Display only.** There is no button, slider, text input or write field, and the validator rejects keys such as `write`, `onclick`, `script`, `expression`, `url`, `html`. Operating a machine from a screen is a separate decision (safety, liability), not hidden in this format.
2. **Bindings use `machine_id` + tag name**, never raw PLC addresses, so changing an address in the site model changes every screen at once.
3. **No expressions or scripts.** A value shown is a tag's value; derived numbers belong in the site model or the runtime, not in the screen.
4. **Pixel positions on a canvas**, whole numbers, inside the canvas. Widgets may overlap (the editor decides what to allow).
5. **Six widgets for version 1.** More come as new kinds; an old viewer must refuse an unknown kind rather than guess.
6. **Screens never hold values or secrets**, only bindings.

## Open
How a screen photo may be used to SUGGEST widgets (an engineer confirms, client images stay local) is not part of this format; a suggestion would simply produce a normal screen document. How revisions are stored and rolled back is the program's job.
