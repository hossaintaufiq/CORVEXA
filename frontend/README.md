# Corvexa frontend

**Discover connections. Expose patterns. Understand risk.**

Graph intelligence and fraud detection platform for analysts. This is the frontend only: it runs entirely in the browser on **synthetic data**, with no backend and no API calls.

![Overview](docs/screenshots/overview.png)
![Graph explorer](docs/screenshots/graph-focus.png)

## Install and run

Requires Node.js 20.19 or newer (developed on 24).

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

| Command | Does |
|---|---|
| `npm run lint` | ESLint |
| `npm run typecheck` | Route types and `tsc --noEmit` (strict) |
| `npm run test` | Vitest unit tests |
| `npm run check` | All of the above, then a production build |
| `npm run e2e` | Browser click-through against a running app (Edge by default; `BROWSER_CHANNEL=chrome`, `BASE_URL=...`) |

## Features

| Route | Page |
|---|---|
| `/` | Overview: networks needing review, headline measures, trends, geography, activity |
| `/alerts` | Alert triage: filters, sorting, pagination, assign, review, escalate, notes |
| `/investigations`, `/investigations/[id]` | Workflow, supporting and contradicting evidence, unknowns, timeline, next steps |
| `/graph` | Entity graph: expand, filter, search, path highlighting, node and relationship details |
| `/transactions` | Transaction explorer with related graph |
| `/entities` | Profiles, relationship summaries, shared device and identifier detection |
| `/analytics` | Interactive risk charts, each with a table view |
| `/models` | **Illustrative** model evaluation values |
| `/cases` | Create, assign, annotate and attach alerts |
| `/audit` | Audit trail with CSV export |
| `/settings` | Profile, thresholds, display and simulated integration settings |

Across the app: global search (Ctrl K), date range, notifications, DEMO/LOCAL selector, collapsible sidebar and mobile navigation.

## Project structure

```
src/
  app/          routes (App Router)
  components/   layout, common, dashboard, alerts, investigations, graph,
                transactions, entities, analytics, models, cases, audit, settings, ui (shadcn)
  data/mock/    seeded synthetic dataset
  hooks/        date-ranged data, URL-held selection
  lib/          domain rules, graph algorithms, formatting
  store/        Zustand store persisted to localStorage
  config/       navigation, chart colours
  types/        domain interfaces
tests/          unit tests
e2e/            browser smoke test
docs/           screenshots and pull request descriptions
```

## Design system

- **Surfaces:** background `#080b12`, sidebar `#0d1420`, panels `#111b2a`, slate borders
- **Accents:** cyan `#22d3ee` for actions and selection, violet `#8b6cf0` second series
- **Severity:** critical, high, medium and low always appear with a text label, never colour alone
- **Charts:** fixed series order validated for colour-vision separation on the panel colour; one axis per chart
- **Type:** Geist for text, Geist Mono for IDs and amounts
- **Motif:** the crow and network artwork on the overview, echoed by a faint node field in page headers

## Mock data

`src/data/mock` generates the same data on every load from seeded random numbers, anchored to a demo "now" of 13 December 2026. It holds about 480 transactions over 90 days, 74 entities, 32 alerts and 12 cases, with five planted networks: a mule funnel, a circular flow, an account takeover, a card-testing burst and a synthetic identity cluster. All names, emails and phone numbers are invented (`example.com`, `555-01xx`).

Changes you make (assignments, notes, cases, settings) are saved in localStorage. "Reset demo data" in the account menu restores the seed.

## Known limitations

- No authentication, authorisation or server persistence.
- Risk scores are simple rules on synthetic data; model metrics are made up and labeled so.
- Investigation narratives come from per-pattern templates.
- Graph layout runs in the browser and suits hundreds of nodes, not millions.
- LOCAL mode has no data source and keeps showing demo data.
- The geographic view is schematic. Dark theme only.

## Backend integration plan

1. Keep `src/types` as the contract and generate server schemas from it.
2. Put a data-access layer in front of `src/data/mock` and replace it with API calls, adding loading and error states per query.
3. Move store mutations to server endpoints with optimistic updates.
4. Serve neighbourhood and path queries from a graph database.
5. Replace template narratives and scores with model outputs and feature attributions.
6. Add authentication, role checks and an append-only audit log.
