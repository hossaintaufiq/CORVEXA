# feat: add risk analytics

## Overview
Score distribution, pattern distribution, hourly velocity, weekly trends, network connectivity, high-risk sizes, suspicious clusters and entity ranking.

## Implementation
`src/components/analytics/analytics-view.tsx` on the shared chart components.

## UI functionality
Region and pattern filters plus the global date range; tooltips; table view for each chart; select a score bar to list its transactions.

## Screenshot
![Analytics](../screenshots/analytics.png)

## Testing
`npm run check` passes. No console errors.

## Known limitations
Connectivity and ranking cover all time. Velocity is a count by hour, not a per-account rate.

## Backend integration
Pre-aggregated analytics endpoints that accept date, region and pattern filters.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
