"use client";

import "@xyflow/react/dist/style.css";
import {
  Background, BackgroundVariant, Controls, MiniMap, ReactFlow, ReactFlowProvider,
  useNodesState, useReactFlow, type Edge,
} from "@xyflow/react";
import { Maximize, RotateCcw, Route, Network, X } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { cn } from "cn";
import { PageHeader, SimulatedNote } from "@/components/common/ui";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { SEVERITY_COLOR } from "@/config/theme";
import { RELATIONSHIPS } from "@/data/mock";
import { useSelection } from "@/hooks/use-selection";
import { severityOf } from "@/lib/domain";
import { GRAPH_NODES, layout, neighbors, NODE_KINDS, nodeInfo, RELATIONSHIP_TYPES, shortestPath, withNeighbors } from "@/lib/graph";
import { useStore, useThresholds } from "@/store";
import type { NodeKind, RelationshipType } from "@/types";
import { EdgeDetails, NodeDetails } from "./details-panel";
import { EntityNode, type EntityFlowNode } from "./entity-node";
import { KIND } from "./kinds";

const nodeTypes = { entity: EntityNode };
const defaultVisible = () => new Set(GRAPH_NODES.filter((n) => n.cluster).map((n) => n.id));

function initialNodes(): EntityFlowNode[] {
  const positions = layout(GRAPH_NODES.map((n) => n.id));
  return GRAPH_NODES.map((n) => ({
    id: n.id,
    type: "entity",
    position: positions.get(n.id)!,
    data: { ...n, severity: "low", active: false, dim: false },
    ariaLabel: `${KIND[n.kind].label} ${n.id}, ${n.label}`,
  }));
}

function toggle<T>(set: Set<T>, value: T) {
  const next = new Set(set);
  if (!next.delete(value)) next.add(value);
  return next;
}

function Canvas() {
  const thresholds = useThresholds();
  const { fitView } = useReactFlow();
  const [focus] = useSelection("focus");
  const start = focus && nodeInfo(focus) ? focus : undefined;

  const [base] = useState(initialNodes);
  const [nodes, setNodes, onNodesChange] = useNodesState<EntityFlowNode>(base);
  const [visible, setVisible] = useState(() => (start ? withNeighbors([start], 2) : defaultVisible()));
  const [selectedNode, setSelectedNode] = useState<string | undefined>(start);
  const [selectedEdge, setSelectedEdge] = useState<string>();
  const [hiddenKinds, setHiddenKinds] = useState(new Set<NodeKind>());
  const [hiddenTypes, setHiddenTypes] = useState(new Set<RelationshipType>());
  const [highlight, setHighlight] = useState(true);
  const [query, setQuery] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [path, setPath] = useState<{ nodes: string[]; edges: string[] } | null | undefined>();

  const refit = useCallback(() => {
    // Wait a frame so newly revealed nodes are measured first.
    window.setTimeout(() => void fitView({ padding: 0.15, duration: 400 }), 60);
  }, [fitView]);

  const log = useStore.getState().logInspection;
  const select = (id: string) => {
    setSelectedNode(id);
    setSelectedEdge(undefined);
    log(id);
  };

  const reveal = (ids: Iterable<string>) => {
    setVisible((v) => new Set([...v, ...ids]));
    refit();
  };

  const runSearch = () => {
    const needle = query.trim().toLowerCase();
    if (!needle) return;
    const match = GRAPH_NODES.find((n) => n.id.toLowerCase() === needle) ?? GRAPH_NODES.find((n) => `${n.id} ${n.label}`.toLowerCase().includes(needle));
    if (!match) return;
    setHiddenKinds((h) => new Set([...h].filter((k) => k !== match.kind)));
    select(match.id);
    setVisible((v) => new Set([...v, ...withNeighbors([match.id])]));
    window.setTimeout(() => void fitView({ nodes: [...withNeighbors([match.id])].map((id) => ({ id })), duration: 500, maxZoom: 1.2 }), 60);
  };

  const findPath = () => {
    const a = from.trim().toUpperCase();
    const b = to.trim().toUpperCase();
    if (!nodeInfo(a) || !nodeInfo(b)) return setPath(null);
    const found = shortestPath(a, b, RELATIONSHIPS.filter((r) => !hiddenTypes.has(r.type)));
    setPath(found);
    if (found) {
      setHiddenKinds(new Set());
      setVisible((v) => new Set([...v, ...found.nodes]));
      window.setTimeout(() => void fitView({ nodes: found.nodes.map((id) => ({ id })), padding: 0.25, duration: 500 }), 60);
    }
  };

  const reset = () => {
    setNodes(base);
    setVisible(defaultVisible());
    setHiddenKinds(new Set());
    setHiddenTypes(new Set());
    setSelectedNode(undefined);
    setSelectedEdge(undefined);
    setPath(undefined);
    setFrom("");
    setTo("");
    setQuery("");
    refit();
  };

  const shown = useMemo(
    () => new Set([...visible].filter((id) => !hiddenKinds.has(nodeInfo(id)!.kind))),
    [visible, hiddenKinds],
  );
  const near = selectedNode ? new Set([selectedNode, ...neighbors(selectedNode)]) : undefined;
  const onPath = new Set(path?.nodes);
  const pathEdges = new Set(path?.edges);

  const flowNodes = nodes.map((n) => ({
    ...n,
    hidden: !shown.has(n.id),
    data: {
      ...n.data,
      severity: severityOf(n.data.riskScore, thresholds),
      active: n.id === selectedNode || onPath.has(n.id),
      dim: path ? !onPath.has(n.id) : near ? !near.has(n.id) : false,
    },
  }));

  const flowEdges: Edge[] = RELATIONSHIPS.filter((r) => shown.has(r.source) && shown.has(r.target) && !hiddenTypes.has(r.type)).map((r) => {
    const isPath = pathEdges.has(r.id);
    const isNear = r.id === selectedEdge || r.source === selectedNode || r.target === selectedNode;
    const bad = highlight && r.suspicious;
    const color = isPath || r.id === selectedEdge ? "#22d3ee" : bad ? "#ef4f5f" : "#4a5c7d";
    const dim = path ? !isPath : selectedNode ? !isNear : false;
    return {
      id: r.id,
      source: r.source,
      target: r.target,
      type: "straight",
      animated: isPath,
      label: isPath || r.id === selectedEdge || (isNear && !path) ? r.type : undefined,
      labelStyle: { fill: "#e6edf7", fontSize: 9 },
      labelBgStyle: { fill: "#111b2a" },
      style: { stroke: color, strokeWidth: isPath || r.id === selectedEdge ? 3 : bad ? 1.6 : 1, opacity: dim ? 0.12 : bad || isNear ? 0.85 : 0.5 },
      markerEnd: { type: "arrowclosed" as const, color, width: 14, height: 14 },
      interactionWidth: 14,
    };
  });

  const check = "flex cursor-pointer items-center gap-2 py-0.5 text-[13px]";

  return (
    <div className="grid grid-cols-1 gap-3 xl:grid-cols-[230px_minmax(0,1fr)_320px]">
      <aside aria-label="Graph controls" className="space-y-4 rounded-lg border bg-surface p-3">
        <form onSubmit={(e) => { e.preventDefault(); runSearch(); }}>
          <label htmlFor="graph-search" className="mb-1 block text-xs text-muted-foreground">Find an entity</label>
          <div className="flex gap-1.5">
            <Input id="graph-search" list="graph-ids" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ID or name" className="h-8" />
            <Button type="submit" size="sm" variant="outline">Find</Button>
          </div>
          <datalist id="graph-ids">{GRAPH_NODES.map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}</datalist>
        </form>

        <form onSubmit={(e) => { e.preventDefault(); findPath(); }} className="space-y-1.5">
          <p className="text-xs text-muted-foreground">Path between two entities</p>
          <Input list="graph-ids" value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Start ID" aria-label="Path start" className="h-8" />
          <Input list="graph-ids" value={to} onChange={(e) => setTo(e.target.value)} placeholder="End ID" aria-label="Path end" className="h-8" />
          <div className="flex gap-1.5">
            <Button type="submit" size="sm" disabled={!from || !to}><Route /> Highlight path</Button>
            {path !== undefined && <Button type="button" size="sm" variant="ghost" onClick={() => setPath(undefined)}><X /> Clear</Button>}
          </div>
          <p role="status" className="text-xs">
            {path === null && <span className="text-warning">No path found. Check both IDs and the relationship filters.</span>}
            {path && <span>{path.edges.length} hops: <span className="font-mono">{path.nodes.join(" → ")}</span></span>}
          </p>
          <button type="button" className="text-xs text-primary hover:underline" onClick={() => { setFrom("ACC-1009"); setTo("PER-6001"); }}>
            Try ACC-1009 to PER-6001
          </button>
        </form>

        <div className="grid grid-cols-2 gap-x-3 xl:grid-cols-1">
          <fieldset>
            <legend className="mb-1 text-xs text-muted-foreground">Entity types</legend>
            {NODE_KINDS.map((k) => {
              const Icon = KIND[k].icon;
              return (
                <label key={k} className={check}>
                  <Checkbox checked={!hiddenKinds.has(k)} onCheckedChange={() => setHiddenKinds((s) => toggle(s, k))} />
                  <Icon aria-hidden className="size-3.5 text-muted-foreground" /> {KIND[k].label}
                </label>
              );
            })}
          </fieldset>
          <fieldset className="xl:mt-3">
            <legend className="mb-1 text-xs text-muted-foreground">Relationship types</legend>
            {RELATIONSHIP_TYPES.map((t) => (
              <label key={t} className={check}>
                <Checkbox checked={!hiddenTypes.has(t)} onCheckedChange={() => setHiddenTypes((s) => toggle(s, t))} />
                <span className="font-mono text-[11px]">{t}</span>
              </label>
            ))}
          </fieldset>
        </div>
        <label className={check}>
          <Checkbox checked={highlight} onCheckedChange={(v) => setHighlight(v === true)} /> Highlight suspicious links
        </label>
      </aside>

      <div className="min-w-0">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => reveal(GRAPH_NODES.map((n) => n.id))} disabled={visible.size === GRAPH_NODES.length}><Network /> Show full network</Button>
          <Button size="sm" variant="outline" onClick={() => refit()}><Maximize /> Fit to screen</Button>
          <Button size="sm" variant="outline" onClick={reset}><RotateCcw /> Reset graph</Button>
          <span aria-live="polite" className="ml-auto text-xs text-muted-foreground">{shown.size} nodes, {flowEdges.length} relationships</span>
        </div>
        <div className="h-[70dvh] min-h-[460px] overflow-hidden rounded-lg border bg-[#0a101b]">
          <ReactFlow
            nodes={flowNodes}
            edges={flowEdges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onNodeClick={(_, n) => select(n.id)}
            onNodeDoubleClick={(_, n) => reveal(neighbors(n.id))}
            onEdgeClick={(_, e) => { setSelectedEdge(e.id); setSelectedNode(undefined); }}
            onPaneClick={() => { setSelectedEdge(undefined); setSelectedNode(undefined); }}
            forceColorMode="dark"
            fitView
            fitViewOptions={{ padding: 0.12 }}
            minZoom={0.12}
            maxZoom={2.5}
            nodesConnectable={false}
            deleteKeyCode={null}
          >
            <Background variant={BackgroundVariant.Dots} gap={24} color="#1c2940" />
            <Controls showInteractive={false} />
            <MiniMap pannable zoomable className="!hidden sm:!block" nodeColor={(n) => SEVERITY_COLOR[(n as EntityFlowNode).data.severity]} maskColor="#080b12cc" bgColor="#0d1420" />
          </ReactFlow>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>Ring colour shows risk:</span>
          {(["critical", "high", "medium", "low"] as const).map((s) => (
            <span key={s} className="flex items-center gap-1.5"><span className="size-2.5 rounded-full border-2" style={{ borderColor: SEVERITY_COLOR[s] }} />{s}</span>
          ))}
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-critical" />suspicious link</span>
          <span>Double-click a node to expand it.</span>
        </div>
      </div>

      <aside aria-label="Selection details" className={cn("scrollbar-thin max-h-[calc(70dvh+4rem)] overflow-y-auto rounded-lg border bg-surface p-3")}>
        {selectedNode ? (
          <NodeDetails
            key={selectedNode}
            id={selectedNode}
            hiddenNeighbors={neighbors(selectedNode).filter((n) => !visible.has(n)).length}
            onExpand={() => reveal(neighbors(selectedNode))}
            onPathEnd={(end) => (end === "from" ? setFrom : setTo)(selectedNode)}
          />
        ) : selectedEdge ? (
          <EdgeDetails id={selectedEdge} />
        ) : (
          <div className="space-y-2 text-muted-foreground">
            <h2 className="font-semibold text-foreground">Nothing selected</h2>
            <p>Select a node to see its risk, activity and alerts, or select a line to see what connects two entities.</p>
          </div>
        )}
      </aside>
    </div>
  );
}

export function Explorer() {
  return (
    <>
      <PageHeader title="Graph explorer" description="Trace how accounts, devices, people and payments connect." actions={<SimulatedNote />} />
      <ReactFlowProvider>
        <Canvas />
      </ReactFlowProvider>
    </>
  );
}
