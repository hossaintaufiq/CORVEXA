"use client";

import { useMemo } from "react";
import { TextLink } from "@/components/common/ui";
import { SEVERITY_COLOR } from "@/config/theme";
import { RELATIONSHIPS } from "@/data/mock";
import { severityOf } from "@/lib/domain";
import { layout, nodeInfo } from "@/lib/graph";
import { useThresholds } from "@/store";

/** Static neighbourhood sketch used inside detail views. */
export function GraphPreview({ ids, focus }: { ids: string[]; focus?: string }) {
  const thresholds = useThresholds();
  const key = ids.join(",");
  const positions = useMemo(() => layout(key.split(","), false), [key]);
  const points = [...positions.values()];
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const box = [Math.min(...xs) - 60, Math.min(...ys) - 40, Math.max(...xs) - Math.min(...xs) + 120, Math.max(...ys) - Math.min(...ys) + 80];
  return (
    <figure>
      <svg viewBox={box.join(" ")} role="img" aria-label={`Connections between ${ids.join(", ")}`} className="h-64 w-full rounded-md border bg-[#0a101b]">
        {RELATIONSHIPS.filter((r) => positions.has(r.source) && positions.has(r.target)).map((r) => {
          const a = positions.get(r.source)!;
          const b = positions.get(r.target)!;
          return <line key={r.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={r.suspicious ? "#ef4f5f" : "#4a5c7d"} strokeOpacity={0.6}><title>{r.type}</title></line>;
        })}
        {ids.map((id) => {
          const p = positions.get(id)!;
          const node = nodeInfo(id)!;
          return (
            <g key={id}>
              <title>{node.label}</title>
              <circle cx={p.x} cy={p.y} r={id === focus ? 15 : 11} fill="#111b2a" stroke={SEVERITY_COLOR[severityOf(node.riskScore, thresholds)]} strokeWidth={id === focus ? 4 : 2.5} />
              <text x={p.x} y={p.y + 28} textAnchor="middle" fontSize="11" fill="#93a3bd" className="font-mono">{id}</text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-1 text-xs">
        <TextLink href={`/graph?focus=${focus ?? ids[0]}`}>Open in graph explorer</TextLink>
      </figcaption>
    </figure>
  );
}
