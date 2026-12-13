# feat: add case management

## Overview
Case list with filters and sorting, a new-case dialog, and a case drawer with status, assignment, notes, alert attachment, related entities and history.

## Implementation
`src/components/cases/` (`cases-view`, `case-drawer`, `create-case-dialog`, `alert-picker`).

## UI functionality
Create, assign, annotate, attach alerts, change status and open the investigation. Everything persists locally and is audited.

## Screenshot
![Cases](../screenshots/cases.png)
![Case](../screenshots/case-detail.png)

## Testing
`npm run check` passes. No console errors.

## Known limitations
Cases cannot be deleted and alerts cannot be detached, which keeps the history intact.

## Backend integration
Case CRUD with optimistic updates, permissions and server-side history.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
