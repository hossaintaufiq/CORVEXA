# feat: build the overview dashboard

## Overview
Analytical home page: networks needing review, six headline measures, trends, distribution, recent alerts, top entities, geographic risk and investigation activity.

## Implementation
- `src/components/dashboard/`: `overview`, `threat-banner` (brand art and ranked networks), `geo-map` (schematic SVG bubble map)
- `src/components/common/charts.tsx`: trend and bar charts with tooltips and a table view
- `src/hooks/use-ranged.ts`: global date range filtering
- Chart colours validated for colour-vision separation on the surface colour

## UI functionality
Date range drives every ranged figure; chart/table toggles; selectable map regions; cross-links activate as their pages land.

## Screenshot
![Overview](../screenshots/overview.png)

## Testing
`npm run check` passes (lint, types, tests, build). No console errors in browser smoke test.

## Known limitations
All figures are simulated. The map is schematic, not a geographic projection.

## Backend integration
Aggregation endpoints for the headline measures, daily series and regional totals.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
