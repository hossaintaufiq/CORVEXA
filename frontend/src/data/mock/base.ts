import type { Analyst, PatternId } from "@/types";

/** Fixed "now" for the demo dataset, so dates and charts are stable. */
export const DEMO_NOW = "2026-12-13T12:00:00.000Z";
const DAY = 86_400_000;

/** Small seeded PRNG (mulberry32) so every load produces identical demo data. */
export function createRng(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (min: number, max: number) => Math.floor(next() * (max - min + 1)) + min,
    pick: <T>(items: readonly T[]) => items[Math.floor(next() * items.length)],
  };
}

export const daysAgo = (days: number, hour = 12, minute = 0) => {
  const d = new Date(Date.parse(DEMO_NOW) - days * DAY);
  d.setUTCHours(hour, minute, 0, 0);
  return d.toISOString();
};

export const addMinutes = (iso: string, minutes: number) =>
  new Date(Date.parse(iso) + minutes * 60_000).toISOString();

export const ANALYSTS: Analyst[] = [
  { id: "AN-01", name: "Demo Analyst", role: "Senior Fraud Analyst", initials: "DA" },
  { id: "AN-02", name: "Rowan Ellis", role: "Fraud Analyst", initials: "RE" },
  { id: "AN-03", name: "Sasha Imani", role: "AML Investigator", initials: "SI" },
  { id: "AN-04", name: "Teo Marsh", role: "Risk Analyst", initials: "TM" },
  { id: "AN-05", name: "Noor Calder", role: "Team Lead", initials: "NC" },
];

export const CURRENT_USER_ID = "AN-01";

export const analystName = (id?: string) =>
  ANALYSTS.find((a) => a.id === id)?.name ?? "Unassigned";

export interface PatternProfile {
  label: string;
  reason: string;
  indicators: string[];
  summary: string;
  confidence: number;
  supporting: string[];
  contradicting: string[];
  unknowns: string[];
  nextSteps: string[];
}

export const PATTERNS: Record<PatternId, PatternProfile> = {
  "mule-funnel": {
    label: "Mule account funnel",
    reason: "Multiple accounts funnel funds to one beneficiary from a shared device",
    indicators: ["Shared device", "Fan-in to one beneficiary", "Rapid pass-through"],
    summary:
      "Several accounts that share a device are sending similar amounts to the same beneficiary. The structure is consistent with a money mule funnel, but it does not prove one.",
    confidence: 0.78,
    supporting: [
      "Five accounts initiated transfers from the same device fingerprint",
      "Funds converge on a single beneficiary within short windows",
      "Two account holders share one phone number",
    ],
    contradicting: [
      "Some accounts have earlier ordinary spending history",
      "A shared device can occur in a household or a shared workplace",
    ],
    unknowns: [
      "Beneficiary ownership has not been verified",
      "Source of incoming funds is outside the observed data",
    ],
    nextSteps: [
      "Verify beneficiary ownership with the receiving institution",
      "Request source-of-funds information for the sending accounts",
      "Review enrolment logs for the shared device",
    ],
  },
  "circular-flow": {
    label: "Circular fund flow",
    reason: "Funds return to the originating account through intermediaries",
    indicators: ["Cyclic transfers", "Near-equal amounts", "Shared address"],
    summary:
      "Funds move through three accounts and return to the origin with small deductions. Legitimate intercompany settlement can look the same.",
    confidence: 0.64,
    supporting: [
      "Transfers form a closed loop across three accounts",
      "Amounts decrease by a consistent small margin at each hop",
      "All three accounts list the same address",
    ],
    contradicting: [
      "Transfers carry consistent reference descriptions",
      "Activity recurs on a regular schedule, as settlements often do",
    ],
    unknowns: [
      "Commercial relationship between the account holders",
      "Whether invoices exist for the transfers",
    ],
    nextSteps: [
      "Request invoices or contracts supporting the transfers",
      "Check corporate registry records for common ownership",
      "Compare loop timing against stated business activity",
    ],
  },
  "account-takeover": {
    label: "Possible account takeover",
    reason: "New device followed by high-value transfers to new payees",
    indicators: ["New device", "New payee", "Velocity spike"],
    summary:
      "An established account began sending high-value transfers minutes after an unrecognised device appeared. The holder may also simply have changed devices.",
    confidence: 0.71,
    supporting: [
      "Device had never been seen on this account before",
      "Transfer velocity far exceeds the account's 90-day baseline",
      "Payees were added shortly before the transfers",
    ],
    contradicting: [
      "No failed login attempts are recorded in the demo data",
      "Account holder has made large one-off payments before",
    ],
    unknowns: ["Whether the holder recognises the device", "Session origin network"],
    nextSteps: [
      "Contact the account holder through a verified channel",
      "Hold pending transfers until the holder confirms",
      "Trace onward movement from the receiving account",
    ],
  },
  "card-testing": {
    label: "Card testing burst",
    reason: "Burst of small authorisations at one merchant from one device",
    indicators: ["Micro-transactions", "Burst velocity", "Single device"],
    summary:
      "Many low-value authorisations hit one merchant from a single device across different accounts. A faulty retry loop could also produce this shape.",
    confidence: 0.82,
    supporting: [
      "Many small authorisations within minutes",
      "One device spans several unrelated accounts",
      "A larger purchase follows the micro-transactions",
    ],
    contradicting: ["The merchant sells low-priced digital goods, where small baskets are normal"],
    unknowns: ["Merchant retry configuration", "Card issuer decline codes"],
    nextSteps: [
      "Ask the merchant for authorisation and decline logs",
      "Apply a velocity limit for the device",
      "Notify issuers of the affected accounts",
    ],
  },
  "synthetic-identity": {
    label: "Synthetic identity cluster",
    reason: "Distinct customers share contact identifiers and pay one beneficiary",
    indicators: ["Shared email", "Shared phone", "Shared address"],
    summary:
      "Three customer profiles overlap on contact details and pay the same beneficiary. Family members legitimately share identifiers, so overlap alone is weak evidence.",
    confidence: 0.57,
    supporting: [
      "Three profiles share an email, phone or address",
      "All three use the same device",
      "All three pay the same beneficiary",
    ],
    contradicting: [
      "Shared identifiers are common in households",
      "Transaction amounts are modest and irregular",
    ],
    unknowns: ["Whether identity documents were independently verified", "Relationship between holders"],
    nextSteps: [
      "Re-run identity verification on the three profiles",
      "Check document metadata for reuse",
      "Monitor for a coordinated increase in limits",
    ],
  },
  anomaly: {
    label: "Behavioural anomaly",
    reason: "Amount or timing deviates from the account's usual behaviour",
    indicators: ["Unusual amount", "Off-hours activity"],
    summary:
      "A single transaction deviates from the account baseline. There is no network evidence linking it to a wider pattern.",
    confidence: 0.34,
    supporting: ["Amount is well above the account's typical range"],
    contradicting: ["No shared devices or identifiers", "Counterparty has been paid before"],
    unknowns: ["Purpose of payment"],
    nextSteps: ["Review recent account history", "Close as a false positive if the purpose is confirmed"],
  },
};
