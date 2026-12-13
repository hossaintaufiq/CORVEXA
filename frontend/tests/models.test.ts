import { describe, expect, it } from "vitest";
import { DATASET_INFO, MODEL_EVALUATIONS } from "@/data/mock";

describe("illustrative model data", () => {
  it("is internally consistent", () => {
    for (const m of MODEL_EVALUATIONS) {
      const { tp, fp, fn, tn } = m.confusion;
      expect(tp + fn).toBe(DATASET_INFO.testPositives);
      expect(tp + fp + fn + tn).toBe(DATASET_INFO.testRows);
      expect(m.precision).toBeCloseTo(tp / (tp + fp), 3);
      expect(m.recallAtK).toBeLessThanOrEqual(1);
    }
  });
});
