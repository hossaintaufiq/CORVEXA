import type { Entity } from "@/types";
import { SEED_ENTITIES } from "./entities";
import { RELATIONSHIPS, TRANSACTIONS } from "./activity";

/** Entity risk: strongest linked activity, lifted slightly by each indicator. */
function scoreEntity(entity: Entity): number {
  const linked = new Set([entity.id]);
  for (const r of RELATIONSHIPS) {
    if (r.type === "ASSOCIATED_WITH" || r.type === "SHARES_IDENTIFIER") {
      if (r.source === entity.id) linked.add(r.target);
      if (r.target === entity.id) linked.add(r.source);
    }
  }
  const scores = TRANSACTIONS.filter(
    (t) => linked.has(t.senderId) || linked.has(t.receiverId) || linked.has(t.deviceId),
  )
    .map((t) => t.riskScore)
    .sort((a, b) => b - a)
    .slice(0, 5);
  const average = scores.length ? scores.reduce((s, n) => s + n, 0) / scores.length : 10;
  const weight = entity.type === "merchant" && !entity.cluster ? 0.6 : 1;
  return Math.min(98, Math.round(average * weight + entity.indicators.length * 3));
}

export const ENTITIES: Entity[] = SEED_ENTITIES.map((e) => ({ ...e, riskScore: scoreEntity(e) }));

const entityIndex = new Map(ENTITIES.map((e) => [e.id, e]));
const transactionIndex = new Map(TRANSACTIONS.map((t) => [t.id, t]));

export const getEntity = (id: string) => entityIndex.get(id);
export const getTransaction = (id: string) => transactionIndex.get(id);
export const entityLabel = (id: string) => entityIndex.get(id)?.label ?? id;
export const transactionsFor = (id: string) =>
  TRANSACTIONS.filter(
    (t) => t.senderId === id || t.receiverId === id || t.deviceId === id || t.merchantId === id,
  );

export { TRANSACTIONS, RELATIONSHIPS };
export * from "./base";
export * from "./records";
export * from "./models";
export { CLUSTERS, REGIONS } from "./entities";
