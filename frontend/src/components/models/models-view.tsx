"use client";

import { useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BarsChart, ChartPanel } from "@/components/common/charts";
import { DataTable } from "@/components/common/data-table";
import { Fields, FilterSelect, Mono, PageHeader, Panel, SimulatedNote } from "@/components/common/ui";
import { CHART, SERIES } from "@/config/theme";
import { DATASET_INFO, MODEL_EVALUATIONS } from "@/data/mock";
import { formatDate, formatNumber, formatPercent } from "@/lib/format";
import type { ModelEvaluation } from "@/types";

const METRICS: [label: string, value: (m: ModelEvaluation) => string][] = [
  ["Precision", (m) => formatPercent(m.precision)],
  ["Recall", (m) => formatPercent(m.recall)],
  ["F1-score", (m) => m.f1.toFixed(3)],
  ["PR-AUC", (m) => m.prAuc.toFixed(3)],
  ["ROC-AUC", (m) => m.rocAuc.toFixed(3)],
  [`Precision@${DATASET_INFO.k}`, (m) => formatPercent(m.precisionAtK)],
  [`Recall@${DATASET_INFO.k}`, (m) => formatPercent(m.recallAtK)],
  ["False-positive rate", (m) => formatPercent(m.falsePositiveRate, 2)],
  ["Inference latency", (m) => `${m.latencyMs} ms`],
];

export function ModelsView() {
  const [runId, setRunId] = useState(MODEL_EVALUATIONS[0].id);
  const run = MODEL_EVALUATIONS.find((m) => m.id === runId)!;
  // Newest run of each model family.
  const latest = MODEL_EVALUATIONS.filter((m, i) => MODEL_EVALUATIONS.findIndex((o) => o.model === m.model) === i);
  const comparison = latest.map((m) => ({ model: m.model, precision: m.precision, recall: m.recall, prAuc: m.prAuc }));
  const comparisonSeries = [
    { key: "precision", label: "Precision", color: SERIES[0] },
    { key: "recall", label: "Recall", color: SERIES[1] },
    { key: "prAuc", label: "PR-AUC", color: SERIES[2] },
  ];
  const curve = run.prCurve.map((p) => ({ recall: p.recall.toFixed(2), precision: p.precision }));
  const { tp, fp, fn, tn } = run.confusion;
  const cells = [
    ["True positive", tp, "Fraud caught", tp / (tp + fn)],
    ["False negative", fn, "Fraud missed", fn / (tp + fn)],
    ["False positive", fp, "Legitimate flagged", fp / (fp + tn)],
    ["True negative", tn, "Legitimate passed", tn / (fp + tn)],
  ] as const;

  return (
    <>
      <PageHeader
        title="Model performance"
        description="The evaluation view that real results will populate."
        actions={<FilterSelect label="Evaluation run" value={runId} onChange={setRunId} options={MODEL_EVALUATIONS.map((m) => ({ value: m.id, label: `${m.id} ${m.model}` }))} />}
      />
      <div role="note" className="mb-4 rounded-lg border border-warning/50 bg-warning/10 px-4 py-3">
        <p className="font-semibold text-warning">Illustrative values only</p>
        <p className="max-w-[90ch]">No model has been trained or evaluated. Every number on this page was written to demonstrate the layout and is not a Corvexa benchmark.</p>
      </div>

      <dl className="mb-4 grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-3 xl:grid-cols-5">
        {METRICS.map(([label, value]) => (
          <div key={label} className="bg-surface px-4 py-3">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{value(run)}</dd>
            <dd className="text-xs text-warning">Illustrative</dd>
          </div>
        ))}
        <div className="bg-surface" />
      </dl>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ChartPanel title="Precision-recall curve" description={`${run.id}, illustrative`} rows={curve} x={{ key: "recall", label: "Recall" }} series={[{ key: "precision", label: "Precision", color: SERIES[0] }]} format={(v) => v.toFixed(2)}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={curve} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
              <CartesianGrid stroke={CHART.grid} vertical={false} />
              <XAxis dataKey="recall" stroke={CHART.axis} fontSize={11} tickLine={false} axisLine={false} interval={3} />
              <YAxis domain={[0, 1]} stroke={CHART.axis} fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "#162337", border: "1px solid #2a3b57", borderRadius: 6, fontSize: 12 }} labelFormatter={(v) => `Recall ${v}`} />
              <Area dataKey="precision" name="Precision" stroke={SERIES[0]} strokeWidth={2} fill={SERIES[0]} fillOpacity={0.14} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartPanel>
        <ChartPanel title="Model comparison" description="Latest run of each model, illustrative" rows={comparison} x={{ key: "model", label: "Model" }} series={comparisonSeries} format={(v) => v.toFixed(2)}>
          <BarsChart rows={comparison} x="model" series={comparisonSeries} format={(v) => v.toFixed(2)} />
        </ChartPanel>
        <Panel title="Confusion matrix" description={`${run.id} on ${formatNumber(DATASET_INFO.testRows)} test rows, illustrative`}>
          <div className="grid grid-cols-2 gap-2">
            {cells.map(([name, count, meaning, share], i) => (
              <div key={name} className="rounded-md border p-3" style={{ backgroundColor: `rgb(15 155 184 / ${0.06 + (i === 0 || i === 3 ? share * 0.3 : share * 0.15)})` }}>
                <p className="text-xs text-muted-foreground">{name}</p>
                <p className="text-2xl font-semibold tabular-nums">{formatNumber(count)}</p>
                <p className="text-xs">{meaning}, {formatPercent(share)}</p>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Dataset information" description="Describes an imagined dataset">
          <Fields
            items={[
              ["Name", DATASET_INFO.name],
              ["Rows", formatNumber(DATASET_INFO.rows)],
              ["Test rows", formatNumber(DATASET_INFO.testRows)],
              ["Fraud cases in test", formatNumber(DATASET_INFO.testPositives)],
              ["Features", DATASET_INFO.features],
              ["Split", DATASET_INFO.split],
            ]}
          />
        </Panel>
        <Panel className="xl:col-span-2" title="Evaluation run history" description="Select a row to view that run" flush>
          <DataTable
            caption="Evaluation runs"
            rows={MODEL_EVALUATIONS}
            rowKey={(m) => m.id}
            onRowClick={(m) => setRunId(m.id)}
            selectedKey={runId}
            initialSort={{ key: "at", desc: true }}
            columns={[
              { key: "id", header: "Run", sortValue: (m) => m.id, render: (m) => <Mono>{m.id}</Mono> },
              { key: "model", header: "Model", sortValue: (m) => m.model, render: (m) => m.model },
              { key: "at", header: "Date", sortValue: (m) => m.runAt, render: (m) => formatDate(m.runAt) },
              { key: "p", header: "Precision", align: "right", sortValue: (m) => m.precision, render: (m) => formatPercent(m.precision) },
              { key: "r", header: "Recall", align: "right", sortValue: (m) => m.recall, render: (m) => formatPercent(m.recall) },
              { key: "pr", header: "PR-AUC", align: "right", sortValue: (m) => m.prAuc, render: (m) => m.prAuc.toFixed(3) },
              { key: "ms", header: "Latency", align: "right", optional: true, sortValue: (m) => m.latencyMs, render: (m) => `${m.latencyMs} ms` },
              { key: "tag", header: "Data", render: () => <span className="text-xs text-warning">Illustrative</span> },
            ]}
          />
        </Panel>
      </div>
      <div className="mt-4"><SimulatedNote>Illustrative demo data, not measured results</SimulatedNote></div>
    </>
  );
}
