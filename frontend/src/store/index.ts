"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AuditCategory, AuditEvent, Case, FraudAlert, Note, Severity, WorkflowStatus } from "@/types";
import { analystName, CURRENT_USER_ID } from "@/data/mock/base";
import { SEED_ALERTS, SEED_AUDIT, SEED_CASES } from "@/data/mock/records";
import { DEFAULT_THRESHOLDS, severityOf, type DateRange, type Thresholds } from "@/lib/domain";

export interface Notification {
  id: string;
  title: string;
  body: string;
  at: string;
  read: boolean;
  href: string;
}

export interface Settings {
  profile: { name: string; email: string; role: string };
  workspace: { name: string; timezone: string };
  thresholds: Thresholds;
  alerts: { criticalOnly: boolean; assignmentNotices: boolean; dailyDigest: boolean };
  display: { compactTables: boolean; reduceMotion: boolean };
  model: { activeModel: string; autoRescore: boolean };
  sources: Record<string, boolean>;
  access: Record<string, string>;
}

const DEFAULT_SETTINGS: Settings = {
  profile: { name: "Demo Analyst", email: "analyst@example.com", role: "Senior Fraud Analyst" },
  workspace: { name: "Corvexa Demo Workspace", timezone: "UTC" },
  thresholds: DEFAULT_THRESHOLDS,
  alerts: { criticalOnly: false, assignmentNotices: true, dailyDigest: false },
  display: { compactTables: false, reduceMotion: false },
  model: { activeModel: "Graph neural network", autoRescore: false },
  sources: { "Core banking feed": true, "Card authorisation stream": true, "Device intelligence": false, "Watchlist screening": false },
  access: { "AN-01": "Investigator", "AN-02": "Investigator", "AN-03": "Investigator", "AN-04": "Viewer", "AN-05": "Administrator" },
};

const seedNotifications = (): Notification[] =>
  SEED_ALERTS.filter((a) => a.status === "new").slice(0, 4).map((a, i) => ({
    id: `NTF-${a.id}`,
    title: `New alert ${a.id}`,
    body: a.reason,
    at: a.detectedAt,
    read: i > 2,
    href: `/alerts?id=${a.id}`,
  }));

const seedData = () => ({
  alerts: SEED_ALERTS,
  cases: SEED_CASES,
  audit: SEED_AUDIT,
  notifications: seedNotifications(),
  settings: DEFAULT_SETTINGS,
});

export interface CorvexaState {
  alerts: FraudAlert[];
  cases: Case[];
  audit: AuditEvent[];
  notifications: Notification[];
  settings: Settings;
  dateRange: DateRange;
  environment: "DEMO" | "LOCAL";
  sidebarCollapsed: boolean;

  setDateRange: (range: DateRange) => void;
  setEnvironment: (environment: "DEMO" | "LOCAL") => void;
  toggleSidebar: () => void;
  markNotificationsRead: () => void;

  assignAlert: (alertId: string, analystId?: string) => void;
  reviewAlert: (alertId: string) => void;
  addAlertNote: (alertId: string, text: string) => void;
  openInvestigation: (alertId: string) => string;
  escalateAlert: (alertId: string) => string;

  createCase: (input: { title: string; severity?: Severity; assigneeId?: string; alertIds: string[] }) => string;
  setCaseStatus: (caseId: string, status: WorkflowStatus) => void;
  assignCase: (caseId: string, analystId?: string) => void;
  addCaseNote: (caseId: string, text: string) => void;
  attachAlerts: (caseId: string, alertIds: string[]) => void;
  toggleStep: (caseId: string, step: string) => void;

  logInspection: (entityId: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  resetDemo: () => void;
}

const nowIso = () => new Date().toISOString();
const nextNumber = (ids: string[]) => Math.max(0, ...ids.map((id) => Number(id.split("-")[1]) || 0)) + 1;
const note = (text: string): Note => ({
  id: `NOTE-${Date.now()}-${Math.round(Math.random() * 1e4)}`,
  authorId: CURRENT_USER_ID,
  createdAt: nowIso(),
  text,
});

export const useStore = create<CorvexaState>()(
  persist(
    (set, get) => {
      const log = (category: AuditCategory, action: string, targetId: string, details: string) =>
        set((s) => ({
          audit: [
            { id: `AUD-${nextNumber(s.audit.map((e) => e.id))}`, timestamp: nowIso(), actorId: CURRENT_USER_ID, category, action, targetId, details },
            ...s.audit,
          ],
        }));

      const notify = (title: string, body: string, href: string) =>
        set((s) => ({
          notifications: [
            { id: `NTF-${Date.now()}-${s.notifications.length}`, title, body, href, at: nowIso(), read: false },
            ...s.notifications,
          ].slice(0, 20),
        }));

      const patchAlert = (id: string, patch: Partial<FraudAlert>) =>
        set((s) => ({ alerts: s.alerts.map((a) => (a.id === id ? { ...a, ...patch } : a)) }));

      const patchCase = (id: string, patch: Partial<Case>) =>
        set((s) => ({ cases: s.cases.map((c) => (c.id === id ? { ...c, ...patch, updatedAt: nowIso() } : c)) }));

      const caseForAlert = (alertId: string) => get().cases.find((c) => c.alertIds.includes(alertId));

      return {
        ...seedData(),
        dateRange: { preset: "90d" },
        environment: "DEMO",
        sidebarCollapsed: false,

        setDateRange: (dateRange) => set({ dateRange }),
        setEnvironment: (environment) => set({ environment }),
        toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
        markNotificationsRead: () =>
          set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),

        assignAlert: (alertId, analystId) => {
          patchAlert(alertId, { assigneeId: analystId });
          log("assignment", "Alert assigned", alertId, `Assigned to ${analystName(analystId)}`);
          if (analystId && get().settings.alerts.assignmentNotices) {
            notify(`${alertId} assigned`, `Now with ${analystName(analystId)}`, `/alerts?id=${alertId}`);
          }
        },
        reviewAlert: (alertId) => {
          patchAlert(alertId, { reviewed: true });
          log("alert", "Alert reviewed", alertId, "Marked as reviewed");
        },
        addAlertNote: (alertId, text) => {
          const alert = get().alerts.find((a) => a.id === alertId);
          if (!alert || !text.trim()) return;
          patchAlert(alertId, { notes: [...alert.notes, note(text.trim())] });
          log("alert", "Note added", alertId, text.trim());
        },
        openInvestigation: (alertId) => {
          const alert = get().alerts.find((a) => a.id === alertId);
          if (!alert) return "";
          const existing = caseForAlert(alertId);
          const caseId =
            existing?.id ??
            get().createCase({ title: `${alertId} investigation`, assigneeId: alert.assigneeId ?? CURRENT_USER_ID, alertIds: [alertId] });
          const current = get().cases.find((c) => c.id === caseId)!;
          if (current.status === "new") get().setCaseStatus(caseId, "investigating");
          if (alert.status === "new") patchAlert(alertId, { status: "investigating" });
          return caseId;
        },
        escalateAlert: (alertId) => {
          const caseId = get().openInvestigation(alertId);
          if (caseId) {
            get().setCaseStatus(caseId, "escalated");
            patchAlert(alertId, { status: "escalated" });
            log("alert", "Alert escalated", alertId, `Escalated in ${caseId}`);
          }
          return caseId;
        },

        createCase: ({ title, severity, assigneeId, alertIds }) => {
          const linked = get().alerts.filter((a) => alertIds.includes(a.id));
          const id = `CASE-${nextNumber(get().cases.map((c) => c.id))}`;
          const top = Math.max(0, ...linked.map((a) => a.riskScore));
          const created: Case = {
            id,
            title: title.trim() || "Untitled case",
            severity: severity ?? severityOf(top, get().settings.thresholds),
            status: "new",
            assigneeId,
            alertIds: linked.map((a) => a.id),
            entityIds: [...new Set(linked.flatMap((a) => a.entityIds))],
            createdAt: nowIso(),
            updatedAt: nowIso(),
            notes: [],
          };
          set((s) => ({ cases: [created, ...s.cases] }));
          log("case", "Case created", id, created.title);
          notify(`${id} created`, created.title, `/investigations/${id}`);
          return id;
        },
        setCaseStatus: (caseId, status) => {
          const current = get().cases.find((c) => c.id === caseId);
          if (!current || current.status === status) return;
          patchCase(caseId, { status });
          // Keep attached alerts in step with their case.
          set((s) => ({
            alerts: s.alerts.map((a) =>
              current.alertIds.includes(a.id) ? { ...a, status, reviewed: a.reviewed || status === "resolved" || status === "closed" } : a,
            ),
          }));
          log("investigation", "Status changed", caseId, `${current.status} → ${status}`);
        },
        assignCase: (caseId, analystId) => {
          patchCase(caseId, { assigneeId: analystId });
          log("assignment", "Case assigned", caseId, `Assigned to ${analystName(analystId)}`);
        },
        addCaseNote: (caseId, text) => {
          const current = get().cases.find((c) => c.id === caseId);
          if (!current || !text.trim()) return;
          patchCase(caseId, { notes: [...current.notes, note(text.trim())] });
          log("case", "Note added", caseId, text.trim());
        },
        attachAlerts: (caseId, alertIds) => {
          const current = get().cases.find((c) => c.id === caseId);
          if (!current) return;
          const fresh = get().alerts.filter((a) => alertIds.includes(a.id) && !current.alertIds.includes(a.id));
          if (!fresh.length) return;
          patchCase(caseId, {
            alertIds: [...current.alertIds, ...fresh.map((a) => a.id)],
            entityIds: [...new Set([...current.entityIds, ...fresh.flatMap((a) => a.entityIds)])],
          });
          log("case", "Alerts attached", caseId, fresh.map((a) => a.id).join(", "));
        },

        toggleStep: (caseId, step) => {
          const current = get().cases.find((c) => c.id === caseId);
          if (!current) return;
          const done = current.completedSteps ?? [];
          const has = done.includes(step);
          patchCase(caseId, { completedSteps: has ? done.filter((s) => s !== step) : [...done, step] });
          log("investigation", has ? "Step reopened" : "Step completed", caseId, step);
        },

        logInspection: (entityId) => {
          // One entry per entity per burst of clicks.
          const last = get().audit[0];
          if (last?.category === "entity" && last.targetId === entityId) return;
          log("entity", "Entity inspected", entityId, "Profile opened");
        },
        updateSettings: (patch) => {
          set((s) => ({ settings: { ...s.settings, ...patch } }));
          log("settings", "Settings saved", "workspace", `Updated ${Object.keys(patch).join(", ")}`);
        },
        resetDemo: () => set({ ...seedData(), dateRange: { preset: "90d" } }),
      };
    },
    { name: "corvexa-demo", version: 1, storage: createJSONStorage(() => localStorage), skipHydration: true },
  ),
);

export const useThresholds = () => useStore((s) => s.settings.thresholds);
