# feat: implement interactive fraud graph explorer

## Overview
Heterogeneous entity graph (React Flow) with accounts, people, transactions, devices, merchants, beneficiaries, addresses, emails and phones.

## Implementation
- `src/lib/graph.ts`: neighbourhoods, shortest path, deterministic clustered force layout
- `src/components/graph/`: `explorer`, `entity-node`, `details-panel`, `graph-preview`

## UI functionality
Zoom, pan, drag, minimap; node and edge inspection; expand neighbours; entity and relationship filters; search; path highlighting; suspicious-link highlighting; reset and fit. `?focus=ID` deep links. The investigation page gains a case network preview.

## Screenshot
![Graph](../screenshots/graph.png)

## Testing
`npm run check` passes, including 5 graph tests. No console errors.

## Known limitations
Layout is computed in the browser and suits hundreds of nodes, not tens of thousands. Path search is fewest hops, not weighted by risk. On narrow screens the controls stack above the canvas.

## Backend integration
Neighbourhood and path queries against a graph store, returning the `Relationship` shape.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
