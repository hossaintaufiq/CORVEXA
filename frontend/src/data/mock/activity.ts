import type { PatternId, Relationship, RelationshipType, Transaction, TransactionStatus } from "@/types";
import { addMinutes, createRng, daysAgo, PATTERNS } from "./base";
import { BACKGROUND_ACCOUNT_IDS, BACKGROUND_DEVICE_IDS, REGIONS } from "./entities";

const rng = createRng(29);
const FX = { USD: 1, EUR: 1.08, GBP: 1.27 } as const;

type Draft = Pick<
  Transaction,
  "senderId" | "receiverId" | "merchantId" | "deviceId" | "amount" | "timestamp" | "riskScore" | "pattern"
> & { currency?: Transaction["currency"] };

const drafts: Draft[] = [];

function suspicious(
  pattern: PatternId, timestamp: string, senderId: string, receiverId: string,
  deviceId: string, amount: number, riskScore: number, merchantId?: string,
) {
  drafts.push({ pattern, timestamp, senderId, receiverId, deviceId, amount, riskScore, merchantId });
}

// Harbor funnel: five accounts, one device, one beneficiary.
[34, 19, 8, 2].forEach((day, wave) => {
  ["ACC-1001", "ACC-1002", "ACC-1003", "ACC-1004", "ACC-1005"].forEach((account, i) => {
    if ((wave + i) % 4 === 3) return;
    suspicious("mule-funnel", daysAgo(day, 2, i * 7), account, "BEN-3001", "DEV-2001",
      rng.int(2800, 4900), rng.int(68, 94));
  });
});

// Meridian loop: A → B → C → A.
[41, 27, 13, 5].forEach((day) => {
  const base = rng.int(18000, 26000);
  const start = daysAgo(day, 10, 5);
  [["ACC-1006", "ACC-1007"], ["ACC-1007", "ACC-1008"], ["ACC-1008", "ACC-1006"]].forEach(
    ([from, to], i) =>
      suspicious("circular-flow", addMinutes(start, i * 95), from, to, "DEV-2005",
        Math.round(base * (1 - i * 0.015)), rng.int(55, 82)),
  );
});

// Lantern takeover: new device, rapid transfers, then onward movement.
const takeover = daysAgo(1, 3, 12);
suspicious("account-takeover", takeover, "ACC-1009", "ACC-1010", "DEV-2002", 9800, 93);
suspicious("account-takeover", addMinutes(takeover, 4), "ACC-1009", "BEN-3002", "DEV-2002", 12400, 96);
suspicious("account-takeover", addMinutes(takeover, 9), "ACC-1009", "ACC-1010", "DEV-2002", 7650, 91);
suspicious("account-takeover", addMinutes(takeover, 31), "ACC-1010", "BEN-3002", "DEV-2002", 8900, 88);
suspicious("account-takeover", addMinutes(takeover, 58), "ACC-1010", "BEN-3001", "DEV-2002", 6100, 84);

// Pixelmart burst: micro-authorisations from an emulator.
[11, 4].forEach((day) => {
  const start = daysAgo(day, 23, 1);
  for (let i = 0; i < 9; i++) {
    suspicious("card-testing", addMinutes(start, i * 2), `ACC-101${1 + (i % 3)}`, "MER-4001",
      "DEV-2003", rng.int(1, 6), rng.int(62, 86), "MER-4001");
  }
  suspicious("card-testing", addMinutes(start, 24), "ACC-1012", "MER-4001", "DEV-2003",
    rng.int(900, 1600), rng.int(84, 92), "MER-4001");
});

// Quill identities: overlapping profiles paying one beneficiary.
[52, 37, 22, 9, 3].forEach((day, wave) => {
  suspicious("synthetic-identity", daysAgo(day, 16, 20), ["ACC-1014", "ACC-1015", "ACC-1016"][wave % 3],
    "BEN-3003", "DEV-2006", rng.int(450, 1900), rng.int(48, 72));
});

// Ordinary activity across the last 90 days.
const PAYEES = ["MER-4002", "MER-4003", "MER-4004", "MER-4005", "MER-4006", "BEN-3004", "BEN-3005"];
for (let i = 0; i < 420; i++) {
  const sender = rng.int(0, BACKGROUND_ACCOUNT_IDS.length - 1);
  const receiver =
    rng.next() < 0.2
      ? BACKGROUND_ACCOUNT_IDS[(sender + rng.int(1, 5)) % BACKGROUND_ACCOUNT_IDS.length]
      : rng.pick(PAYEES);
  const odd = rng.next() < 0.018;
  drafts.push({
    timestamp: daysAgo(rng.int(0, 89), rng.int(0, 11), rng.int(0, 59)),
    senderId: BACKGROUND_ACCOUNT_IDS[sender],
    receiverId: receiver,
    merchantId: receiver.startsWith("MER") ? receiver : undefined,
    deviceId: BACKGROUND_DEVICE_IDS[sender],
    amount: odd ? rng.int(4000, 9000) : rng.int(8, 620),
    currency: rng.next() < 0.12 ? rng.pick(["EUR", "GBP"] as const) : "USD",
    riskScore: odd ? rng.int(56, 74) : rng.int(2, 38),
    pattern: odd ? "anomaly" : undefined,
  });
}

const statusFor = (score: number): TransactionStatus =>
  score >= 90 ? "blocked" : score >= 80 ? "held" : score >= 55 ? "flagged" : "cleared";

export const TRANSACTIONS: Transaction[] = drafts
  .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
  .map((d, i) => {
    const currency = d.currency ?? "USD";
    return {
      ...d,
      id: `TXN-${100001 + i}`,
      currency,
      amountUsd: Math.round(d.amount * FX[currency] * 100) / 100,
      status: statusFor(d.riskScore),
      region: REGIONS[(Number(d.senderId.slice(-3)) + (d.pattern ? 0 : i % 3)) % REGIONS.length],
      indicators: d.pattern ? PATTERNS[d.pattern].indicators : [],
    };
  });

// ---- Relationships derived from activity plus identity records ----

const links = new Map<string, Relationship>();

function link(
  type: RelationshipType, source: string, target: string, at: string,
  suspiciousLink: boolean, evidence: string, amountUsd?: number,
) {
  const id = `${type}:${source}:${target}`;
  const existing = links.get(id);
  if (!existing) {
    links.set(id, {
      id, type, source, target, evidence, amountUsd,
      suspicious: suspiciousLink, firstSeen: at, lastSeen: at, count: 1,
    });
    return;
  }
  existing.count = (existing.count ?? 0) + 1;
  existing.suspicious ||= suspiciousLink;
  if (amountUsd !== undefined) existing.amountUsd = (existing.amountUsd ?? 0) + amountUsd;
  if (at < existing.firstSeen) existing.firstSeen = at;
  if (at > existing.lastSeen) existing.lastSeen = at;
}

for (const t of TRANSACTIONS) {
  const flagged = t.riskScore >= 55;
  link("TRANSFERS_TO", t.senderId, t.receiverId, t.timestamp, flagged, "Observed payments", t.amountUsd);
  link("USES_DEVICE", t.senderId, t.deviceId, t.timestamp, flagged, "Device fingerprint on payment");
  // Only notable transactions become graph nodes, which keeps the graph readable.
  if (t.pattern && t.riskScore >= 82) {
    link("INITIATED", t.senderId, t.id, t.timestamp, true, "Payment instruction", t.amountUsd);
    link("RECEIVED_BY", t.id, t.receiverId, t.timestamp, true, "Payment settlement", t.amountUsd);
  }
}

const holder = (person: string, account: string, flagged = false) =>
  link("ASSOCIATED_WITH", person, account, daysAgo(120), flagged, "Account holder record");
const shares = (source: string, identifier: string) =>
  link("SHARES_IDENTIFIER", source, identifier, daysAgo(100), true, "Matching contact record");

holder("PER-6001", "ACC-1001", true);
holder("PER-6001", "ACC-1003");
holder("PER-6002", "ACC-1002", true);
holder("PER-6002", "ACC-1004");
holder("PER-6003", "ACC-1006");
holder("PER-6004", "ACC-1009");
holder("PER-6005", "ACC-1014");
holder("PER-6006", "ACC-1015");
holder("PER-6007", "ACC-1016");

shares("PER-6001", "PHN-8201");
shares("PER-6002", "PHN-8201");
shares("PER-6001", "EML-8102");
shares("ACC-1005", "EML-8102");
["ACC-1006", "ACC-1007", "ACC-1008"].forEach((a) => shares(a, "ADR-8001"));
shares("PER-6005", "EML-8101");
shares("PER-6006", "EML-8101");
shares("PER-6006", "ADR-8002");
shares("PER-6007", "ADR-8002");
["PER-6005", "PER-6006", "PER-6007"].forEach((p) => shares(p, "PHN-8202"));

export const RELATIONSHIPS: Relationship[] = [...links.values()];
