# feat: add audit trail and settings

## Overview
Filterable audit trail with CSV export, and settings for profile, workspace, risk thresholds, alerts, display, model, data sources and access control.

## Implementation
`src/components/audit/`, `src/components/settings/`.

## UI functionality
Audit events from your own actions appear live. Thresholds, compact tables, reduced motion and notification filtering take real effect. Model, data source and access settings are labeled as simulated.

## Screenshot
![Audit](../screenshots/audit.png)
![Settings](../screenshots/settings.png)

## Testing
`npm run check` passes. No console errors.

## Known limitations
No authentication; the audit trail lives in localStorage and is not tamper-evident.

## Backend integration
Append-only audit service, settings persistence, real authentication and role enforcement.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
