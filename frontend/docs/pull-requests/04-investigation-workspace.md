# feat: add the investigation workspace

## Overview
Analyst view of a case: summary, New to Closed workflow, supporting and contradicting evidence, unknowns, confidence, transactions, connected entities, links, timeline, notes and next steps.

## Implementation
`src/components/investigations/`; `buildInvestigation` in `src/lib/domain.ts` derives the analysis from a case's alerts, so user-created cases work too. Adds `Case.completedSteps`.

## UI functionality
Change status, assign, tick off next steps, add notes, open related cases. Status changes carry to attached alerts and are audited. Alerts can now open or escalate an investigation.

## Screenshot
![Workspace](../screenshots/investigation.png)

## Testing
`npm run check` passes. No console errors.

## Known limitations
Narrative text comes from per-pattern templates. Confidence is illustrative, not a model output.

## Backend integration
Investigation endpoint returning evidence for a case; status, assignment, note and step mutations.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
