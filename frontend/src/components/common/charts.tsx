"use client";

import { Table2, ChartColumn } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { CHART } from "@/config/theme";
import { Panel } from "./ui";

export interface Series {
  key: string;
  label: string;
  color: string;
}

type Row = Record<string, string | number>;

const axis = { stroke: CHART.axis, fontSize: 11, tickLine: false, axisLine: false } as const;
const tooltip = {
  contentStyle: { background: "#162337", border: "1px solid #2a3b57", borderRadius: 6, fontSize: 12 },
  labelStyle: { color: "#e6edf7", fontWeight: 600 },
  itemStyle: { color: "#e6edf7", padding: 0 },
  cursor: { fill: "#1b2a4280", stroke: "#2a3b57" },
} as const;

/** A chart panel with a table view of the same rows, so values never depend on colour or hover. */
export function ChartPanel({
  title, description, rows, x, series, format = String, children, className, actions,
}: {
  title: string; description?: string; rows: Row[]; x: { key: string; label: string };
  series: Series[]; format?: (value: number) => string; children: ReactNode; className?: string; actions?: ReactNode;
}) {
  const [table, setTable] = useState(false);
  return (
    <Panel
      title={title}
      description={description}
      className={className}
      actions={
        <div className="flex items-center gap-2">
          {actions}
          <Button variant="ghost" size="icon-sm" onClick={() => setTable(!table)} aria-pressed={table} aria-label={table ? `Show ${title} chart` : `Show ${title} as table`}>
            {table ? <ChartColumn /> : <Table2 />}
          </Button>
        </div>
      }
    >
      {rows.length === 0 ? (
        <p className="grid h-56 place-items-center text-muted-foreground">No data in this range.</p>
      ) : table ? (
        <div className="scrollbar-thin h-56 overflow-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-muted-foreground">
                <th scope="col" className="pb-1 font-medium">{x.label}</th>
                {series.map((s) => <th key={s.key} scope="col" className="pb-1 text-right font-medium">{s.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={String(r[x.key])} className="border-t border-border/60">
                  <th scope="row" className="py-1 font-normal">{r[x.key]}</th>
                  {series.map((s) => <td key={s.key} className="py-1 text-right font-mono">{format(Number(r[s.key]))}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="h-56">{children}</div>
      )}
    </Panel>
  );
}

export function TrendChart({ rows, x, series, format = String, onSelect }: {
  rows: Row[]; x: string; series: Series[]; format?: (v: number) => string; onSelect?: (label: string) => void;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={rows} margin={{ top: 4, right: 8, bottom: 0, left: -8 }} onClick={(e) => onSelect && e?.activeLabel !== undefined && onSelect(String(e.activeLabel))}>
        <CartesianGrid stroke={CHART.grid} vertical={false} />
        <XAxis dataKey={x} {...axis} minTickGap={28} />
        <YAxis {...axis} tickFormatter={format} width={52} />
        <Tooltip {...tooltip} formatter={(v) => format(Number(v))} />
        {series.length > 1 && <Legend iconSize={8} wrapperStyle={{ fontSize: 12 }} />}
        {series.map((s) => (
          <Area key={s.key} dataKey={s.key} name={s.label} type="monotone" stroke={s.color} strokeWidth={2} fill={s.color} fillOpacity={0.14} isAnimationActive={false} />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

/** Rows may carry a `fill` to colour individual bars. */
export function BarsChart({ rows, x, series, format = String, horizontal, stacked, onSelect }: {
  rows: Row[]; x: string; series: Series[]; format?: (v: number) => string;
  horizontal?: boolean; stacked?: boolean; onSelect?: (label: string) => void;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={rows}
        layout={horizontal ? "vertical" : "horizontal"}
        margin={{ top: 4, right: 8, bottom: 0, left: horizontal ? 8 : -8 }}
        onClick={(e) => onSelect && e?.activeLabel !== undefined && onSelect(String(e.activeLabel))}
        style={onSelect ? { cursor: "pointer" } : undefined}
      >
        <CartesianGrid stroke={CHART.grid} vertical={!!horizontal} horizontal={!horizontal} />
        {horizontal ? (
          <>
            <XAxis type="number" {...axis} tickFormatter={format} />
            <YAxis type="category" dataKey={x} {...axis} width={132} />
          </>
        ) : (
          <>
            <XAxis dataKey={x} {...axis} minTickGap={8} />
            <YAxis {...axis} tickFormatter={format} width={52} />
          </>
        )}
        <Tooltip {...tooltip} formatter={(v) => format(Number(v))} />
        {series.length > 1 && <Legend iconSize={8} wrapperStyle={{ fontSize: 12 }} />}
        {series.map((s) => (
          <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color} stackId={stacked ? "a" : undefined} radius={stacked ? 0 : horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]} maxBarSize={32} stroke={CHART.surface} strokeWidth={stacked ? 2 : 0} isAnimationActive={false} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
