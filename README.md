# CORVEXA

**Graph intelligence and fraud detection platform.** Discover connections. Expose patterns. Understand risk.

Fraud rarely shows up in one transaction. It shows up in the links: five accounts on one device, money that loops back to where it started, three "customers" sharing a phone number. Corvexa lets an analyst see those links, weigh the evidence for and against, and work a case to a decision.

![Overview dashboard](frontend/docs/screenshots/overview.png)

## Project status

| Part | Status |
|---|---|
| Frontend (Next.js, TypeScript) | **Built and tested** |
| Data | **Synthetic**, generated in the browser |
| Backend API, database, authentication | **Designed, not yet built** |
| Fraud detection models | **Designed, not yet built** |

Everything shown in the screenshots runs today. The model metrics page holds illustrative values and says so on screen.

## For reviewers: five-minute tour

```bash
git clone https://github.com/hossaintaufiq/CORVEXA.git
cd CORVEXA/frontend
npm install
npm run dev        # http://localhost:3000
```

1. **Overview:** pick a network under "connected networks need review" and select **Trace network**.
2. **Graph explorer:** select **Try ACC-1009 to PER-6001**, then **Highlight path**.
3. **Fraud alerts:** open an alert, add a note, escalate it and open the investigation.
4. **Investigation:** compare supporting evidence, contradicting evidence and unknowns, then move the case along.
5. **Audit trail:** see your own actions recorded.

## What it does

### Trace fraud networks

An interactive graph of accounts, people, transactions, devices, merchants, beneficiaries, addresses, emails and phones. Expand neighbours, filter by type, highlight the path between two entities and inspect any node or relationship.

![Graph explorer](frontend/docs/screenshots/graph-focus.png)

### Investigate with the doubt left in

Each case shows why it looks suspicious and also what argues against it. Correlation is never presented as proof.

![Investigation workspace](frontend/docs/screenshots/investigation.png)

### Analyse risk

Score distribution, fraud patterns, transaction velocity, network connectivity and cluster ranking. Every chart has a table view.

![Risk analytics](frontend/docs/screenshots/analytics.png)

### Everything else

| Area | Capabilities |
|---|---|
| Alerts | Search, filter, sort, assign, review, escalate, annotate |
| Transactions | Filtering, detail view, related-payment graph |
| Entities | Risk profiles, shared device and identifier detection |
| Cases | Create, assign, attach alerts, track history |
| Audit trail | Filterable event log with CSV export |
| Model performance | Evaluation layout with **illustrative** values |
| Settings | Risk thresholds that update severity across the app |

## Fraud patterns in the demo data

| Pattern | What the graph shows |
|---|---|
| Mule funnel | Several accounts, one device, one beneficiary |
| Circular flow | Funds returning to the origin through intermediaries |
| Account takeover | New device, then rapid high-value transfers |
| Card testing | Bursts of tiny authorisations from an emulator |
| Synthetic identity | Distinct profiles sharing contact details |

## Frontend engineering

**Stack:** Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS 4, shadcn/ui, React Flow, d3-force, Recharts, Zustand, Framer Motion, Vitest, Playwright.

```mermaid
flowchart LR
  M[Seeded mock data] --> D[Domain rules and graph algorithms]
  S[Zustand store + localStorage] --> D
  D --> P[Pages and components]
  P -- actions --> S
```

Decisions worth a look:

- **One source of truth.** Every page derives from one typed, deterministic dataset, so totals, alerts, graph nodes and cases agree.
- **Graph logic separate from UI.** Neighbourhoods, shortest path and clustered layout are plain tested functions in [`graph.ts`](frontend/src/lib/graph.ts).
- **Derived investigations.** A case's analysis is built from its alerts, so new cases get one too: [`domain.ts`](frontend/src/lib/domain.ts).
- **Accessible charts and controls.** Text labels alongside severity colour, table views for charts, keyboard-operable tables, reduced-motion support.

**Quality:** 20 unit tests, a 13-step browser test, strict type checking, linting and a production build.

```bash
npm run check                    # lint, types, unit tests, build
npm run build && npm start       # then, in another terminal:
npm run e2e                      # browser test (uses Microsoft Edge by default)
```

## Backend architecture (planned)

> This section is a design. None of it is implemented yet.

```mermaid
flowchart LR
  UI[Next.js frontend] --> API[API service<br/>FastAPI]
  API --> PG[(PostgreSQL<br/>cases, users, audit)]
  API --> G[(Neo4j<br/>entity graph)]
  SRC[Transaction stream] --> W[Ingestion worker]
  W --> G
  W --> ML[Scoring service<br/>rules + graph model]
  ML --> PG
```

| Concern | Planned approach |
|---|---|
| API | FastAPI with OpenAPI schemas matching [`src/types`](frontend/src/types/index.ts) |
| Relational data | PostgreSQL for cases, alerts, users and an append-only audit log |
| Graph queries | Neo4j for neighbourhoods, paths and cluster detection |
| Detection | Rules baseline, then gradient boosting, then a graph neural network |
| Explainability | Feature attributions and the subgraph behind each score |
| Security | Token authentication and role-based access |
| Deployment | Docker Compose for local use, CI running tests on every pull request |

Planned endpoints:

| Method and path | Purpose |
|---|---|
| `GET /alerts` | Filtered, paginated alert queue |
| `PATCH /alerts/{id}` | Assign, review, escalate |
| `POST /cases`, `PATCH /cases/{id}` | Case lifecycle |
| `GET /entities/{id}/neighbors` | Graph expansion |
| `GET /graph/path` | Path between two entities |
| `GET /models/evaluations` | Measured model results |

## Roadmap

- [x] Frontend with all analyst workflows
- [x] Synthetic dataset and tests
- [ ] API service and database
- [ ] Graph database and path queries
- [ ] Ingestion and rules-based scoring
- [ ] Trained models with real evaluation on a public or synthetic benchmark
- [ ] Authentication and role enforcement

## Repository layout

```
frontend/
  src/app/          routes
  src/components/   feature and shared components
  src/data/mock/    synthetic dataset
  src/lib/          domain rules and graph algorithms
  src/store/        client state
  tests/  e2e/      unit and browser tests
```

More detail in the [frontend README](frontend/README.md).

## Data and privacy

All people, accounts, companies and transactions are invented. No real personal or financial data is used.
