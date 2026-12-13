import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, type SimulationNodeDatum } from "d3-force";
import type { NodeKind, Relationship, RelationshipType } from "@/types";
import { ENTITIES, getEntity, getTransaction, RELATIONSHIPS } from "@/data/mock";

export const NODE_KINDS: NodeKind[] = ["account", "person", "transaction", "device", "merchant", "beneficiary", "address", "email", "phone"];
export const RELATIONSHIP_TYPES: RelationshipType[] = ["INITIATED", "RECEIVED_BY", "USES_DEVICE", "SHARES_IDENTIFIER", "TRANSFERS_TO", "ASSOCIATED_WITH"];

export type GraphNodeInfo = {
  id: string;
  kind: NodeKind;
  label: string;
  riskScore: number;
  cluster?: string;
};

export function nodeInfo(id: string): GraphNodeInfo | undefined {
  const entity = getEntity(id);
  if (entity) return { id, kind: entity.type, label: entity.label, riskScore: entity.riskScore, cluster: entity.cluster };
  const txn = getTransaction(id);
  if (txn) return { id, kind: "transaction", label: id, riskScore: txn.riskScore, cluster: getEntity(txn.senderId)?.cluster };
  return undefined;
}

export const GRAPH_NODES: GraphNodeInfo[] = [...new Set([...ENTITIES.map((e) => e.id), ...RELATIONSHIPS.flatMap((r) => [r.source, r.target])])]
  .map((id) => nodeInfo(id)!);

export const edgesOf = (id: string) => RELATIONSHIPS.filter((r) => r.source === id || r.target === id);

export const neighbors = (id: string) => [...new Set(edgesOf(id).map((r) => (r.source === id ? r.target : r.source)))];

export function withNeighbors(ids: Iterable<string>, hops = 1): Set<string> {
  const out = new Set(ids);
  for (let i = 0; i < hops; i++) for (const id of [...out]) for (const n of neighbors(id)) out.add(n);
  return out;
}

/** Fewest-hop path, ignoring edge direction. Returns null when the two are not connected. */
export function shortestPath(from: string, to: string, edges: Relationship[] = RELATIONSHIPS) {
  const adjacency = new Map<string, { node: string; edge: string }[]>();
  for (const e of edges) {
    for (const [a, b] of [[e.source, e.target], [e.target, e.source]]) {
      if (!adjacency.has(a)) adjacency.set(a, []);
      adjacency.get(a)!.push({ node: b, edge: e.id });
    }
  }
  const previous = new Map<string, { node: string; edge: string } | null>([[from, null]]);
  const queue = [from];
  while (queue.length) {
    const current = queue.shift()!;
    if (current === to) {
      const nodes = [current];
      const used: string[] = [];
      let step = previous.get(current);
      while (step) {
        nodes.unshift(step.node);
        used.unshift(step.edge);
        step = previous.get(step.node);
      }
      return { nodes, edges: used };
    }
    for (const next of adjacency.get(current) ?? []) {
      if (!previous.has(next.node)) {
        previous.set(next.node, { node: current, edge: next.edge });
        queue.push(next.node);
      }
    }
  }
  return null;
}

const CENTERS: Record<string, [number, number]> = {
  harbor: [-520, -180],
  takeover: [40, -300],
  identity: [580, -130],
  loop: [420, 340],
  testing: [-300, 380],
};

/** Deterministic force layout that keeps each suspicious cluster together. */
export function layout(ids: string[], clustered = true): Map<string, { x: number; y: number }> {
  type Datum = SimulationNodeDatum & { id: string; cx: number; cy: number };
  const nodes: Datum[] = ids.map((id, i) => {
    const cluster = nodeInfo(id)?.cluster;
    const angle = i * 2.4;
    const [cx, cy] = !clustered ? [0, 0] : cluster ? CENTERS[cluster] : [Math.cos(angle) * 950, Math.sin(angle) * 620];
    return { id, cx, cy, x: cx + Math.cos(angle) * 60, y: cy + Math.sin(angle) * 60 };
  });
  const present = new Set(ids);
  const links = RELATIONSHIPS.filter((r) => present.has(r.source) && present.has(r.target)).map((r) => ({ source: r.source, target: r.target }));
  const simulation = forceSimulation(nodes)
    .force("link", forceLink<Datum, { source: string; target: string }>(links).id((d) => d.id).distance(115).strength(clustered ? 0.12 : 0.5))
    .force("charge", forceManyBody().strength(-260).distanceMax(450))
    .force("collide", forceCollide(58))
    .force("x", forceX<Datum>((d) => d.cx).strength(clustered ? 0.16 : 0.08))
    .force("y", forceY<Datum>((d) => d.cy).strength(clustered ? 0.16 : 0.1))
    .stop();
  for (let i = 0; i < 260; i++) simulation.tick();
  return new Map(nodes.map((n) => [n.id, { x: Math.round(n.x!), y: Math.round(n.y!) }]));
}

/** Devices and identifiers this entity uses that other entities also use. */
export function sharedWith(id: string) {
  const isLink = (r: Relationship) => r.type === "USES_DEVICE" || r.type === "SHARES_IDENTIFIER";
  return RELATIONSHIPS.filter((r) => isLink(r) && r.source === id)
    .map((r) => ({
      via: r.target,
      others: RELATIONSHIPS.filter((o) => isLink(o) && o.target === r.target && o.source !== id).map((o) => o.source),
    }))
    .filter((s) => s.others.length > 0);
}
