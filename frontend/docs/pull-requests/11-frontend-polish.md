# feat: polish Corvexa frontend and add end-to-end checks

## Overview
Final pass over layout, consistency and verification.

## Changes
- Alert and transaction tables no longer clip columns at 1440px
- Seeded alerts now share the status and owner of their case
- Drawers focus the panel on open instead of a link partway down
- Graph canvas background and node spacing
- `e2e/smoke.mjs`: 13 browser steps over the main actions
- Full README

## Screenshot
![Graph](../screenshots/graph.png)

## Testing
`npm run check` passes (20 unit tests); `npm run e2e` passes 13 of 13 with no console errors or warnings.

## Known limitations
See `frontend/README.md`.

## Backend integration
See the integration plan in `frontend/README.md`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
