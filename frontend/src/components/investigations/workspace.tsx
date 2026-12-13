"use client";

import { CircleCheck, CircleHelp, CircleMinus } from "lucide-react";
import { AnalystSelect } from "@/components/common/analyst-select";
import { Notes } from "@/components/common/notes";
import { EmptyState, Fields, Mono, PageHeader, Panel, RiskScore, SeverityBadge, SimulatedNote, StatusBadge, Tag, TextLink } from "@/components/common/ui";
import { GraphPreview } from "@/components/graph/graph-preview";
import { Checkbox } from "@/components/ui/checkbox";
import { SERIES } from "@/config/theme";
import { ENTITIES, getTransaction, RELATIONSHIPS } from "@/data/mock";
import { buildInvestigation, severityOf } from "@/lib/domain";
import { formatDateTime, formatMoney, formatPercent } from "@/lib/format";
import { useStore, useThresholds } from "@/store";
import type { EntityType } from "@/types";
import { Workflow } from "./workflow";

const GROUPS: [title: string, types: EntityType[]][] = [
  ["Accounts and parties", ["account", "person", "beneficiary"]],
  ["Devices", ["device"]],
  ["Merchants", ["merchant"]],
  ["Shared identifiers", ["address", "email", "phone"]],
];

function Evidence({ title, items, icon: Icon, tone }: { title: string; items: string[]; icon: typeof CircleCheck; tone: string }) {
  return (
    <div>
      <h3 className="mb-2 text-[13px] font-semibold">{title}</h3>
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <Icon aria-hidden className={`mt-0.5 size-4 shrink-0 ${tone}`} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Workspace({ caseId }: { caseId: string }) {
  const cases = useStore((s) => s.cases);
  const alerts = useStore((s) => s.alerts);
  const { setCaseStatus, assignCase, addCaseNote, toggleStep } = useStore.getState();
  const thresholds = useThresholds();
  const current = cases.find((c) => c.id === caseId);

  if (!current) {
    return <EmptyState title={`${caseId} was not found`} hint="It may have been removed by a demo reset." action={<TextLink href="/investigations">All investigations</TextLink>} />;
  }

  const view = buildInvestigation(current, alerts, cases);
  const own = alerts.filter((a) => current.alertIds.includes(a.id));
  const transactions = own.map((a) => getTransaction(a.transactionId)!).sort((a, b) => b.riskScore - a.riskScore);
  const ids = new Set(current.entityIds);
  // Pull in holders and identifiers one step out from the case entities.
  for (const r of RELATIONSHIPS) {
    if ((r.type === "ASSOCIATED_WITH" || r.type === "SHARES_IDENTIFIER") && (ids.has(r.source) || ids.has(r.target))) {
      ids.add(r.source);
      ids.add(r.target);
    }
  }
  const entities = ENTITIES.filter((e) => ids.has(e.id));
  const links = RELATIONSHIPS.filter((r) => r.suspicious && ids.has(r.source) && ids.has(r.target));
  const done = current.completedSteps ?? [];

  return (
    <>
      <PageHeader
        title={current.title}
        description={`${current.id}, opened ${formatDateTime(current.createdAt)}`}
        actions={<><SimulatedNote /><AnalystSelect label="Assigned to" value={current.assigneeId} onChange={(a) => assignCase(current.id, a)} /></>}
      />
      <Workflow status={current.status} onChange={(s) => setCaseStatus(current.id, s)} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="min-w-0 space-y-4 xl:col-span-2">
          <Panel title="Investigation summary">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <RiskScore score={view.riskScore} />
              <SeverityBadge severity={current.severity} />
              <StatusBadge status={current.status} />
              {view.riskScore > 0 && <span className="text-xs text-muted-foreground">Highest alert score rates as {severityOf(view.riskScore, thresholds)}</span>}
            </div>
            <p className="max-w-[75ch]">{view.summary}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">{view.patterns.map((p) => <Tag key={p} color="#22d3ee">{p}</Tag>)}</div>
          </Panel>

          <Panel title="Why this looks suspicious" description="Correlation in this data is not proof of fraud or of cause.">
            <div className="mb-4">
              <div className="mb-1 flex justify-between text-xs">
                <span id="confidence-label">Pattern confidence (illustrative)</span>
                <span className="font-mono">{formatPercent(view.confidence, 0)}</span>
              </div>
              <div role="meter" aria-labelledby="confidence-label" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(view.confidence * 100)} className="h-2 overflow-hidden rounded-full bg-accent">
                <div className="h-full rounded-full" style={{ width: formatPercent(view.confidence, 0), backgroundColor: SERIES[1] }} />
              </div>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              <Evidence title="Supporting evidence" items={view.supporting} icon={CircleCheck} tone="text-warning" />
              <Evidence title="Contradicting evidence" items={view.contradicting} icon={CircleMinus} tone="text-success" />
              <Evidence title="Unknowns" items={view.unknowns} icon={CircleHelp} tone="text-muted-foreground" />
            </div>
          </Panel>

          <Panel title="Suspicious transactions" flush>
            {transactions.length === 0 ? (
              <EmptyState title="No alerts attached" hint="Attach alerts from case management." />
            ) : (
              <div className="scrollbar-thin overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="text-xs text-muted-foreground">
                    <tr className="border-b">{["Transaction", "From", "To", "Amount", "Time", "Risk"].map((h) => <th key={h} scope="col" className="px-4 py-2 font-medium">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {transactions.map((t) => (
                      <tr key={t.id} className="border-b border-border/60 last:border-0">
                        <td className="px-4 py-2"><TextLink href={`/transactions?id=${t.id}`}><Mono>{t.id}</Mono></TextLink></td>
                        <td className="px-4 py-2"><Mono>{t.senderId}</Mono></td>
                        <td className="px-4 py-2"><Mono>{t.receiverId}</Mono></td>
                        <td className="px-4 py-2"><Mono>{formatMoney(t.amount, t.currency)}</Mono></td>
                        <td className="px-4 py-2 text-xs whitespace-nowrap">{formatDateTime(t.timestamp)}</td>
                        <td className="px-4 py-2"><RiskScore score={t.riskScore} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          {entities.length > 0 && (
            <Panel title="Case network">
              <GraphPreview ids={entities.map((e) => e.id)} focus={own[0]?.entityIds[0]} />
            </Panel>
          )}

          <Panel title="Connected entities" description="Accounts, devices, merchants and identifiers linked to this case">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {GROUPS.map(([title, types]) => {
                const members = entities.filter((e) => types.includes(e.type));
                return (
                  <div key={title}>
                    <h3 className="mb-1.5 text-[13px] font-semibold">{title}</h3>
                    {members.length === 0 ? <p className="text-muted-foreground">None linked.</p> : (
                      <ul className="divide-y divide-border/60 rounded-md border">
                        {members.map((e) => (
                          <li key={e.id} className="flex items-center gap-2 px-2.5 py-1.5">
                            <span className="min-w-0 flex-1">
                              <span className="block truncate">{e.label}</span>
                              <TextLink href={`/entities?id=${e.id}`} className="font-mono text-xs">{e.id}</TextLink>
                            </span>
                            <RiskScore score={e.riskScore} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel title="Evidence" description="Observed links between case entities" flush>
            <ul className="scrollbar-thin max-h-72 divide-y divide-border/60 overflow-y-auto">
              {links.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2">
                  <Mono>{r.source}</Mono>
                  <span className="rounded-sm border px-1.5 text-xs text-muted-foreground">{r.type}</span>
                  <Mono>{r.target}</Mono>
                  <span className="ml-auto text-xs text-muted-foreground">{r.evidence}, seen {r.count} time{r.count === 1 ? "" : "s"}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className="min-w-0 space-y-4">
          <Panel title="Recommended next steps">
            <ul className="space-y-2">
              {view.nextSteps.map((step) => (
                <li key={step}>
                  <label className="flex cursor-pointer gap-2">
                    <Checkbox checked={done.includes(step)} onCheckedChange={() => toggleStep(current.id, step)} className="mt-0.5" />
                    <span className={done.includes(step) ? "text-muted-foreground line-through" : undefined}>{step}</span>
                  </label>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Analyst notes">
            <Notes notes={current.notes} onAdd={(text) => addCaseNote(current.id, text)} />
          </Panel>
          <Panel title="Risk indicators">
            <Fields
              columns={1}
              items={entities.filter((e) => e.indicators.length).map((e) => [e.id, e.indicators.join(", ")])}
            />
          </Panel>
          <Panel title="Related cases">
            {view.relatedCaseIds.length === 0 ? <p className="text-muted-foreground">No other case shares an entity.</p> : (
              <ul className="space-y-1.5">
                {view.relatedCaseIds.map((id) => (
                  <li key={id} className="flex gap-2">
                    <TextLink href={`/investigations/${id}`}><Mono>{id}</Mono></TextLink>
                    <span className="truncate">{cases.find((c) => c.id === id)?.title}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Timeline">
            <ol className="scrollbar-thin max-h-96 space-y-3 overflow-y-auto border-l pl-4">
              {view.timeline.map((entry, i) => (
                <li key={`${entry.at}-${i}`} className="relative">
                  <span aria-hidden className="absolute top-1.5 -left-[21px] size-2 rounded-full bg-primary" />
                  <p className="font-medium">{entry.title}</p>
                  <p className="text-muted-foreground">{entry.detail}</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(entry.at)}</p>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </>
  );
}
