# screen/1 — DRAFT IDEA, nothing is decided

A proposal for the owner to edit. **No program produces or reads this yet.**

The idea: a screen is data, not code. The HMI editor writes it, the viewer renders it:
- a **canvas** (size, grid) and a list of **widgets** (kind, position, size)
- each widget binds to **tags by name** from `site-model/1` (never to raw addresses) and has its own options (range, unit, colours by state)
- standard **templates** (machine state, OEE tile) that an engineer can copy and edit
- a version number so an old screen still opens

Open questions: the widget list for version 1; how a screen photo may be used to SUGGEST widgets (engineer confirms, client data stays local); how screens are versioned and rolled back.
