import { describe, expect, it } from "vitest";
import { RELATIONSHIPS } from "@/data/mock";
import { GRAPH_NODES, layout, NODE_KINDS, RELATIONSHIP_TYPES, shortestPath, withNeighbors } from "@/lib/graph";

describe("graph", () => {
  it("contains every node kind and relationship type", () => {
    for (const kind of NODE_KINDS) expect(GRAPH_NODES.some((n) => n.kind === kind), kind).toBe(true);
    for (const type of RELATIONSHIP_TYPES) expect(RELATIONSHIPS.some((r) => r.type === type), type).toBe(true);
  });

  it("finds a path across clusters and reports each hop", () => {
    const path = shortestPath("ACC-1009", "PER-6001")!;
    expect(path.nodes[0]).toBe("ACC-1009");
    expect(path.nodes.at(-1)).toBe("PER-6001");
    expect(path.edges).toHaveLength(path.nodes.length - 1);
  });

  it("returns null when no route exists", () => {
    expect(shortestPath("ACC-1009", "PER-6001", [])).toBeNull();
  });

  it("expands neighbourhoods one hop at a time", () => {
    const one = withNeighbors(["DEV-2001"], 1);
    expect(one.has("ACC-1001")).toBe(true);
    expect(withNeighbors(["DEV-2001"], 2).size).toBeGreaterThan(one.size);
  });

  it("lays out nodes deterministically", () => {
    const ids = GRAPH_NODES.slice(0, 20).map((n) => n.id);
    expect(layout(ids)).toEqual(layout(ids));
  });
});
