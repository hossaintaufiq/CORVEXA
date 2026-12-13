# feat: add model performance page with illustrative data

## Overview
Precision, recall, F1, PR-AUC, ROC-AUC, Precision@K, Recall@K, false-positive rate, latency, model comparison, confusion matrix, PR curve, dataset information and run history.

**Every value is illustrative. No model was trained or evaluated, and the page says so.**

## Implementation
`src/components/models/models-view.tsx`; data in `src/data/mock/models.ts`.

## UI functionality
Pick an evaluation run from the selector or the history table.

## Screenshot
![Models](../screenshots/models.png)

## Testing
`npm run check` passes, including a consistency test for the confusion matrices.

## Known limitations
Precision-recall curves are synthetic shapes.

## Backend integration
Model registry and evaluation endpoints returning `ModelEvaluation`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
