import type { ModelEvaluation } from "@/types";
import { daysAgo } from "./base";

/** ILLUSTRATIVE ONLY. No model was trained or evaluated to produce these values. */
export const DATASET_INFO = {
  name: "corvexa-synthetic-eval (illustrative)",
  rows: 50_000,
  testRows: 7_500,
  testPositives: 150,
  features: 48,
  split: "Time-ordered 70 / 15 / 15",
  k: 200,
};

const round = (n: number, places = 3) => Math.round(n * 10 ** places) / 10 ** places;

function evaluation(
  id: string, model: string, age: number, tp: number, fp: number,
  prAuc: number, rocAuc: number, hitsAtK: number, latencyMs: number,
): ModelEvaluation {
  const { testRows, testPositives, k } = DATASET_INFO;
  const fn = testPositives - tp;
  const tn = testRows - testPositives - fp;
  const precision = tp / (tp + fp);
  const recall = tp / testPositives;
  const base = testPositives / testRows;
  return {
    id, model, latencyMs, prAuc, rocAuc,
    runAt: daysAgo(age, 6),
    precision: round(precision),
    recall: round(recall),
    f1: round((2 * precision * recall) / (precision + recall)),
    precisionAtK: round(hitsAtK / k),
    recallAtK: round(hitsAtK / testPositives),
    falsePositiveRate: round(fp / (fp + tn), 4),
    confusion: { tp, fp, fn, tn },
    prCurve: Array.from({ length: 21 }, (_, i) => {
      const r = i / 20;
      return { recall: r, precision: round(1 - r ** (1 + prAuc * 5) * (1 - base)) };
    }),
  };
}

export const MODEL_EVALUATIONS: ModelEvaluation[] = [
  evaluation("RUN-108", "Graph neural network", 2, 112, 38, 0.79, 0.962, 118, 41),
  evaluation("RUN-107", "Gradient boosted trees", 2, 104, 49, 0.71, 0.944, 106, 9),
  evaluation("RUN-106", "Logistic regression", 2, 79, 96, 0.48, 0.887, 74, 3),
  evaluation("RUN-105", "Graph neural network", 16, 108, 45, 0.76, 0.955, 113, 44),
  evaluation("RUN-104", "Gradient boosted trees", 16, 101, 55, 0.69, 0.939, 102, 10),
  evaluation("RUN-103", "Graph neural network", 30, 101, 57, 0.72, 0.948, 105, 47),
];
