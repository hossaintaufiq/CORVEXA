# feat: add fraud alert triage

## Overview
Alert queue with search, severity, status, minimum-risk and date filters, sortable columns, pagination and a linkable detail drawer.

## Implementation
`src/components/alerts/` (`alerts-view`, `alert-drawer`), `use-selection` (drawer state in the URL), `analyst-select`.

## UI functionality
Assign to analyst, mark as reviewed, escalate and add notes. All persist locally and write audit events. "Open investigation" appears once the workspace route exists (next PR).

## Screenshot
![Alerts](../screenshots/alerts.png)
![Alert drawer](../screenshots/alert-drawer.png)

## Testing
`npm run check` passes. No console errors.

## Known limitations
Single-record actions only, no bulk triage.

## Backend integration
Alert list with server-side filtering and pagination; assign, review, escalate and note mutations.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
