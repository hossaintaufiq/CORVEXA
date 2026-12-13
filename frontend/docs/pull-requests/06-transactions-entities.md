# feat: add transaction explorer and entity intelligence

## Overview
Searchable, filterable, sortable transaction explorer, and entity profiles across accounts, individuals, devices, merchants, beneficiaries and shared identifiers.

## Implementation
`src/components/transactions/`, `src/components/entities/`, and `sharedWith` in `src/lib/graph.ts`.

## UI functionality
Transaction drawer with indicators, connected entities, related graph and related payments. Entity drawer with risk, relationship summary, shared device and identifier detection, graph preview, alerts and history. Opening a profile is audited.

## Screenshot
![Transactions](../screenshots/transactions.png)
![Entity profile](../screenshots/entity-profile.png)

## Testing
`npm run check` passes. No console errors.

## Known limitations
Currency conversion uses fixed demo rates. Entity risk is a simple rule, not a model.

## Backend integration
Paginated transaction and entity search, profile endpoint, server-side risk scores.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
