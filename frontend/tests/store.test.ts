import { beforeEach, describe, expect, it, vi } from "vitest";

const memory = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (k: string) => memory.get(k) ?? null,
  setItem: (k: string, v: string) => void memory.set(k, v),
  removeItem: (k: string) => void memory.delete(k),
});
const { useStore } = await import("@/store");
const state = () => useStore.getState();

describe("demo store", () => {
  beforeEach(() => state().resetDemo());

  it("creates a case from alerts and records it", () => {
    const [alert] = state().alerts;
    const id = state().createCase({ title: "Test case", alertIds: [alert.id] });
    const created = state().cases.find((c) => c.id === id)!;
    expect(created.entityIds).toEqual(alert.entityIds);
    expect(state().audit[0]).toMatchObject({ action: "Case created", targetId: id });
  });

  it("escalates an alert and keeps alert and case in step", () => {
    const alert = state().alerts.find((a) => a.status === "new")!;
    const id = state().escalateAlert(alert.id);
    expect(state().cases.find((c) => c.id === id)!.status).toBe("escalated");
    expect(state().alerts.find((a) => a.id === alert.id)!.status).toBe("escalated");
  });

  it("does not attach the same alert twice", () => {
    const [target] = state().cases;
    state().attachAlerts(target.id, target.alertIds);
    expect(state().cases.find((c) => c.id === target.id)!.alertIds).toEqual(target.alertIds);
  });

  it("ignores blank notes", () => {
    const [target] = state().cases;
    state().addCaseNote(target.id, "   ");
    expect(state().cases.find((c) => c.id === target.id)!.notes).toHaveLength(target.notes.length);
  });

  it("persists to localStorage", () => {
    state().assignCase("CASE-7005", "AN-02");
    expect(memory.get("corvexa-demo")).toContain("AN-02");
  });
});
