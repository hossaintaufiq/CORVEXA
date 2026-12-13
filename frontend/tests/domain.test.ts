import { describe, expect, it } from "vitest";
import { DEMO_NOW, SEED_ALERTS, SEED_CASES } from "@/data/mock";
import { buildInvestigation, inRange, severityOf } from "@/lib/domain";

describe("domain rules", () => {
  it("maps scores to severity with configurable thresholds", () => {
    expect(severityOf(90)).toBe("critical");
    expect(severityOf(70)).toBe("high");
    expect(severityOf(45)).toBe("medium");
    expect(severityOf(44)).toBe("low");
    expect(severityOf(90, { critical: 95, high: 80, medium: 50 })).toBe("high");
  });

  it("filters by preset and custom date ranges", () => {
    expect(inRange(DEMO_NOW, { preset: "7d" })).toBe(true);
    expect(inRange("2026-01-01T00:00:00Z", { preset: "90d" })).toBe(false);
    expect(inRange("2026-12-01T23:00:00Z", { preset: "custom", from: "2026-12-01", to: "2026-12-01" })).toBe(true);
    expect(inRange("2026-12-02T00:00:00Z", { preset: "custom", to: "2026-12-01" })).toBe(false);
  });

  it("derives an investigation that always shows doubt alongside evidence", () => {
    for (const c of SEED_CASES) {
      const view = buildInvestigation(c, SEED_ALERTS, SEED_CASES);
      expect(view.contradicting.length).toBeGreaterThan(0);
      expect(view.unknowns.length).toBeGreaterThan(0);
      expect(view.confidence).toBeLessThan(1);
      expect(view.relatedCaseIds).not.toContain(c.id);
    }
  });

  it("handles a case with no alerts", () => {
    const view = buildInvestigation({ ...SEED_CASES[0], alertIds: [] }, SEED_ALERTS, SEED_CASES);
    expect(view.confidence).toBe(0);
    expect(view.riskScore).toBe(0);
  });
});
