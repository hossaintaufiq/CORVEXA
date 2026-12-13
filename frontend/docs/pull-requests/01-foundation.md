# feat: add Corvexa frontend foundation, design system and app shell

## Overview
Creates `frontend/` with Next.js 16 (App Router), strict TypeScript, Tailwind 4 and shadcn/ui, plus the shared data layer and shell every later feature uses.

## Implementation
- `src/data/mock/`: seeded, deterministic synthetic dataset with consistent IDs
- `src/types/`: typed domain models
- `src/lib/domain.ts`: severity thresholds, date ranges, investigation derivation
- `src/store/`: Zustand store persisted to localStorage, with audit logging on every action
- `src/components/common/`: page header, panel, badges, data table, drawer, notes
- `src/components/layout/`: collapsible sidebar, mobile navigation, top bar

## UI functionality
Global search (Ctrl K), DEMO/LOCAL selector, date range with custom dates, notification center, account menu with demo reset.

## Screenshot
![Shell](../screenshots/foundation.png)

## Testing
`npm run check`: ESLint, `tsc --noEmit`, 13 Vitest tests and `next build` all pass. Browser smoke test in Edge.

## Known limitations
Navigation and search only offer pages that exist in this branch; later PRs add them. LOCAL mode has no data source.

## Backend integration
Replace `src/data/mock` reads and store actions with API calls that keep the `src/types` shapes.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
