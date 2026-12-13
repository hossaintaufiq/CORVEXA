export type EntityType =
  | "account"
  | "person"
  | "device"
  | "merchant"
  | "beneficiary"
  | "address"
  | "email"
  | "phone";

export type NodeKind = EntityType | "transaction";

export type RelationshipType =
  | "INITIATED"
  | "RECEIVED_BY"
  | "USES_DEVICE"
  | "SHARES_IDENTIFIER"
  | "TRANSFERS_TO"
  | "ASSOCIATED_WITH";

export type Severity = "critical" | "high" | "medium" | "low";

export type WorkflowStatus = "new" | "investigating" | "escalated" | "resolved" | "closed";

export type TransactionStatus = "cleared" | "flagged" | "held" | "blocked";

export type PatternId =
  | "mule-funnel"
  | "circular-flow"
  | "account-takeover"
  | "card-testing"
  | "synthetic-identity"
  | "anomaly";

export interface Entity {
  id: string;
  type: EntityType;
  label: string;
  region: string;
  firstSeen: string;
  riskScore: number;
  indicators: string[];
  cluster?: string;
}

export interface Transaction {
  id: string;
  senderId: string;
  receiverId: string;
  merchantId?: string;
  deviceId: string;
  amount: number;
  currency: "USD" | "EUR" | "GBP";
  amountUsd: number;
  timestamp: string;
  riskScore: number;
  status: TransactionStatus;
  region: string;
  pattern?: PatternId;
  indicators: string[];
}

export interface Relationship {
  id: string;
  source: string;
  target: string;
  type: RelationshipType;
  firstSeen: string;
  lastSeen: string;
  amountUsd?: number;
  count?: number;
  suspicious: boolean;
  evidence: string;
}

export interface Note {
  id: string;
  authorId: string;
  createdAt: string;
  text: string;
}

export interface FraudAlert {
  id: string;
  transactionId: string;
  riskScore: number;
  reason: string;
  pattern: PatternId;
  entityIds: string[];
  amountUsd: number;
  detectedAt: string;
  status: WorkflowStatus;
  reviewed: boolean;
  assigneeId?: string;
  notes: Note[];
}

export interface Case {
  id: string;
  title: string;
  severity: Severity;
  status: WorkflowStatus;
  assigneeId?: string;
  alertIds: string[];
  entityIds: string[];
  createdAt: string;
  updatedAt: string;
  notes: Note[];
  completedSteps?: string[];
}

export interface TimelineEntry {
  at: string;
  title: string;
  detail: string;
}

/** Analysis view of a case. Derived from the case's alerts, never stored separately. */
export interface Investigation {
  caseId: string;
  pattern: PatternId;
  riskScore: number;
  summary: string;
  confidence: number;
  patterns: string[];
  supporting: string[];
  contradicting: string[];
  unknowns: string[];
  nextSteps: string[];
  timeline: TimelineEntry[];
  relatedCaseIds: string[];
}

export type AuditCategory =
  | "alert"
  | "case"
  | "entity"
  | "investigation"
  | "assignment"
  | "settings";

export interface AuditEvent {
  id: string;
  timestamp: string;
  actorId: string;
  category: AuditCategory;
  action: string;
  targetId: string;
  details: string;
}

export interface Analyst {
  id: string;
  name: string;
  role: string;
  initials: string;
}

export interface ModelEvaluation {
  id: string;
  model: string;
  runAt: string;
  precision: number;
  recall: number;
  f1: number;
  prAuc: number;
  rocAuc: number;
  precisionAtK: number;
  recallAtK: number;
  falsePositiveRate: number;
  latencyMs: number;
  confusion: { tp: number; fp: number; fn: number; tn: number };
  prCurve: { recall: number; precision: number }[];
}
