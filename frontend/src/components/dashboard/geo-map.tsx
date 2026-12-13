"use client";

import { useState } from "react";
import { cn } from "cn";
import { Tag } from "@/components/common/ui";
import { SEVERITY_COLOR } from "@/config/theme";
import { REGIONS } from "@/data/mock";
import { severityOf } from "@/lib/domain";
import { formatCompactMoney, titleCase } from "@/lib/format";
import { useThresholds } from "@/store";
import type { Transaction } from "@/types";

// Schematic positions and landmass ellipses [cx, cy, rx, ry]; not geographically exact.
const POSITION: Record<(typeof REGIONS)[number], [number, number]> = {
  "North America": [150, 105],
  "Latin America": [255, 275],
  "Western Europe": [455, 90],
  "Eastern Europe": [545, 80],
  Africa: [500, 230],
  "Middle East": [590, 160],
  "South Asia": [680, 185],
  "East Asia": [780, 125],
  Oceania: [830, 315],
};
const LAND = [[150, 100, 110, 68], [262, 270, 52, 90], [500, 85, 80, 45], [500, 225, 68, 88], [680, 110, 170, 72], [682, 185, 36, 38], [830, 312, 62, 40]];
const DOTS = Array.from({ length: 40 }, (_, row) => Array.from({ length: 76 }, (_, col) => [col * 12 + 40, row * 10 + 20]))
  .flat()
  .filter(([x, y]) => LAND.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1));

export function GeoMap({ transactions }: { transactions: Transaction[] }) {
  const thresholds = useThresholds();
  const [selected, setSelected] = useState<string | null>(null);
  const stats = REGIONS.map((region) => {
    const flagged = transactions.filter((t) => t.region === region && t.status !== "cleared");
    const score = flagged.length ? Math.round(flagged.reduce((s, t) => s + t.riskScore, 0) / flagged.length) : 0;
    return { region, count: flagged.length, score, value: flagged.reduce((s, t) => s + t.amountUsd, 0) };
  });
  const max = Math.max(1, ...stats.map((s) => s.count));

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <svg viewBox="0 0 960 420" role="img" aria-label="Flagged transactions by world region. The list beside the map holds the same values." className="w-full">
        {DOTS.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" fill="#24344f" />)}
        {stats.filter((s) => s.count).map((s) => {
          const [x, y] = POSITION[s.region];
          const color = SEVERITY_COLOR[severityOf(s.score, thresholds)];
          const r = 9 + Math.sqrt(s.count / max) * 26;
          return (
            <g key={s.region} onClick={() => setSelected(s.region)} className="cursor-pointer">
              <title>{`${s.region}: ${s.count} flagged, average risk ${s.score}`}</title>
              <circle cx={x} cy={y} r={r} fill={color} fillOpacity={selected === s.region ? 0.5 : 0.22} stroke={color} strokeWidth="1.5" />
              <text x={x} y={y + 4} textAnchor="middle" fill="#e6edf7" fontSize="14" fontWeight="600">{s.count}</text>
            </g>
          );
        })}
      </svg>
      <ul className="space-y-0.5 text-[13px]">
        {[...stats].sort((a, b) => b.count - a.count).slice(0, 6).map((s) => (
          <li key={s.region}>
            <button type="button" onClick={() => setSelected(selected === s.region ? null : s.region)} aria-pressed={selected === s.region} className={cn("flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-raised", selected === s.region && "bg-accent")}>
              <span className="min-w-0 flex-1">
                <span className="block truncate">{s.region}</span>
                <span className="block text-xs text-muted-foreground">{s.count} flagged, {formatCompactMoney(s.value)}</span>
              </span>
              {s.count > 0 && <Tag color={SEVERITY_COLOR[severityOf(s.score, thresholds)]}>{titleCase(severityOf(s.score, thresholds))} {s.score}</Tag>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
