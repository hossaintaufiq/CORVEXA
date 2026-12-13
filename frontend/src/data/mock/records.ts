import type {
  AuditCategory, AuditEvent, Case, FraudAlert, PatternId, Severity, WorkflowStatus,
} from "@/types";
import { addMinutes, analystName, createRng, daysAgo, PATTERNS } from "./base";
import { RELATIONSHIPS, TRANSACTIONS } from "./activity";

const rng = createRng(47);

const QUOTA: Record<PatternId, number> = {
  "account-takeover": 5,
  "mule-funnel": 8,
  "card-testing": 5,
  "circular-flow": 5,
  "synthetic-identity": 4,
  anomaly: 5,
};

const STATUS_CYCLE: WorkflowStatus[] = [
  "new", "investigating", "new", "escalated", "new", "investigating", "resolved", "closed",
];
const ASSIGNEES = ["AN-01", "AN-01", "AN-03", "AN-03", "AN-02", "AN-04"];

const picked = (Object.keys(QUOTA) as PatternId[])
  .flatMap((pattern) =>
    TRANSACTIONS.filter((t) => t.pattern === pattern)
      .sort((a, b) => b.riskScore - a.riskScore || b.timestamp.localeCompare(a.timestamp))
      .slice(0, QUOTA[pattern]),
  )
  .sort((a, b) => a.timestamp.localeCompare(b.timestamp));

/** Newest first. */
export const SEED_ALERTS: FraudAlert[] = picked
  .map((t, i): FraudAlert => {
    const pattern = t.pattern!;
    const age = picked.length - 1 - i;
    const status = age < 4 ? "new" : STATUS_CYCLE[i % STATUS_CYCLE.length];
    const identifiers = RELATIONSHIPS.filter(
      (r) => r.type === "SHARES_IDENTIFIER" && r.source === t.senderId,
    ).map((r) => r.target);
    return {
      id: `ALT-${5001 + i}`,
      transactionId: t.id,
      riskScore: t.riskScore,
      reason: PATTERNS[pattern].reason,
      pattern,
      entityIds: [t.senderId, t.receiverId, t.deviceId, ...identifiers],
      amountUsd: t.amountUsd,
      detectedAt: addMinutes(t.timestamp, rng.int(1, 6)),
      status,
      reviewed: status === "resolved" || status === "closed",
      assigneeId: status === "new" ? undefined : ASSIGNEES[i % ASSIGNEES.length],
      notes: [],
    };
  })
  .reverse();

type CaseSpec = [
  title: string, pattern: PatternId, slice: [number, number], severity: Severity,
  status: WorkflowStatus, assigneeId: string | undefined, createdDaysAgo: number, note?: string,
];

const CASE_SPECS: CaseSpec[] = [
  ["Lantern account takeover", "account-takeover", [0, 3], "critical", "investigating", "AN-01", 1, "Holder callback requested. Pending transfers held."],
  ["Harbor funnel to Tidewater", "mule-funnel", [0, 4], "critical", "escalated", "AN-03", 7, "Escalated for receiving-bank outreach."],
  ["Pixelmart authorisation burst", "card-testing", [0, 3], "high", "investigating", "AN-02", 4],
  ["Meridian loop transfers", "circular-flow", [0, 3], "high", "investigating", "AN-04", 12, "Invoices requested from account holder."],
  ["Quill identity overlap", "synthetic-identity", [0, 3], "medium", "new", undefined, 3],
  ["Harbor second-wave transfers", "mule-funnel", [4, 8], "high", "new", undefined, 2],
  ["Lantern onward movement", "account-takeover", [3, 5], "high", "escalated", "AN-05", 1],
  ["Unusual high-value payment", "anomaly", [0, 1], "medium", "resolved", "AN-02", 20, "Holder confirmed a vehicle deposit."],
  ["Off-hours transfer review", "anomaly", [1, 2], "low", "closed", "AN-04", 31, "False positive: recurring tuition payment."],
  ["Meridian earlier cycle", "circular-flow", [3, 5], "medium", "resolved", "AN-04", 26],
  ["Pixelmart follow-on purchase", "card-testing", [3, 5], "high", "closed", "AN-02", 10, "Merchant applied a device velocity limit."],
  ["Quill beneficiary monitoring", "synthetic-identity", [3, 4], "low", "new", undefined, 18],
];

export const SEED_CASES: Case[] = CASE_SPECS.map(
  ([title, pattern, [from, to], severity, status, assigneeId, age, note], i) => {
    const alerts = SEED_ALERTS.filter((a) => a.pattern === pattern).slice(from, to);
    const createdAt = daysAgo(age, 8, i * 3);
    return {
      id: `CASE-${7001 + i}`,
      title,
      severity,
      status,
      assigneeId,
      alertIds: alerts.map((a) => a.id),
      entityIds: [...new Set(alerts.flatMap((a) => a.entityIds))],
      createdAt,
      updatedAt: addMinutes(createdAt, 180),
      notes: note
        ? [{ id: `NOTE-${i + 1}`, authorId: assigneeId ?? "AN-01", createdAt: addMinutes(createdAt, 180), text: note }]
        : [],
    };
  },
);

// An alert inside a case shares that case's status and owner.
for (const c of SEED_CASES) {
  for (const alert of SEED_ALERTS.filter((a) => c.alertIds.includes(a.id))) {
    alert.status = c.status;
    alert.assigneeId = c.assigneeId;
    alert.reviewed = c.status === "resolved" || c.status === "closed";
  }
}

const events: Omit<AuditEvent, "id">[] = [];
const add = (
  timestamp: string, actorId: string, category: AuditCategory,
  action: string, targetId: string, details: string,
) => events.push({ timestamp, actorId, category, action, targetId, details });

for (const c of SEED_CASES) {
  const actor = c.assigneeId ?? "AN-05";
  add(c.createdAt, "AN-05", "case", "Case created", c.id, c.title);
  if (c.assigneeId) {
    add(addMinutes(c.createdAt, 12), "AN-05", "assignment", "Case assigned", c.id, `Assigned to ${analystName(c.assigneeId)}`);
    add(addMinutes(c.createdAt, 30), actor, "entity", "Entity inspected", c.entityIds[0], `Profile opened while working ${c.id}`);
  }
  if (c.status !== "new") {
    add(addMinutes(c.createdAt, 90), actor, "investigation", "Status changed", c.id, `new → ${c.status}`);
  }
  for (const note of c.notes) add(note.createdAt, note.authorId, "case", "Note added", c.id, note.text);
}

for (const a of SEED_ALERTS) {
  if (a.reviewed) {
    add(addMinutes(a.detectedAt, 240), a.assigneeId ?? "AN-01", "alert", "Alert reviewed", a.id, a.reason);
  }
}

/** Newest first. */
export const SEED_AUDIT: AuditEvent[] = events
  .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  .map((e, i) => ({ id: `AUD-${9000 + events.length - i}`, ...e }));
