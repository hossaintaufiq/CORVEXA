import { describe, expect, it } from "vitest";
import {
  ENTITIES, getEntity, getTransaction, RELATIONSHIPS, SEED_ALERTS, SEED_AUDIT, SEED_CASES, TRANSACTIONS,
} from "@/data/mock";

const unique = (ids: string[]) => new Set(ids).size === ids.length;
const nodeExists = (id: string) => Boolean(getEntity(id) ?? getTransaction(id));

describe("mock dataset", () => {
  it("is large enough to explore", () => {
    expect(TRANSACTIONS.length).toBeGreaterThanOrEqual(30);
    expect(ENTITIES.length).toBeGreaterThanOrEqual(15);
    expect(SEED_ALERTS.length).toBeGreaterThanOrEqual(10);
    expect(SEED_CASES.length).toBeGreaterThanOrEqual(10);
  });

  it("uses unique IDs", () => {
    for (const set of [TRANSACTIONS, ENTITIES, RELATIONSHIPS, SEED_ALERTS, SEED_CASES, SEED_AUDIT]) {
      expect(unique(set.map((item) => item.id))).toBe(true);
    }
  });

  it("has no dangling references", () => {
    for (const t of TRANSACTIONS) {
      for (const id of [t.senderId, t.receiverId, t.deviceId]) expect(getEntity(id), id).toBeDefined();
    }
    for (const r of RELATIONSHIPS) {
      expect(nodeExists(r.source), r.source).toBe(true);
      expect(nodeExists(r.target), r.target).toBe(true);
    }
    for (const a of SEED_ALERTS) {
      expect(getTransaction(a.transactionId)).toBeDefined();
      for (const id of a.entityIds) expect(getEntity(id), id).toBeDefined();
    }
    const alertIds = new Set(SEED_ALERTS.map((a) => a.id));
    for (const c of SEED_CASES) {
      expect(c.alertIds.length, c.id).toBeGreaterThan(0);
      for (const id of c.alertIds) expect(alertIds.has(id)).toBe(true);
    }
  });

  it("keeps alert status in step with its case", () => {
    for (const c of SEED_CASES) {
      for (const id of c.alertIds) {
        expect(SEED_ALERTS.find((a) => a.id === id)!.status, `${c.id} ${id}`).toBe(c.status);
      }
    }
  });

  it("keeps risk scores in range", () => {
    for (const { riskScore } of [...TRANSACTIONS, ...ENTITIES]) {
      expect(riskScore).toBeGreaterThanOrEqual(0);
      expect(riskScore).toBeLessThanOrEqual(100);
    }
  });
});
