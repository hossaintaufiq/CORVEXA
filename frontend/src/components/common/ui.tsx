"use client";

import Link from "next/link";
import { Inbox, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "cn";
import type { Severity, TransactionStatus, WorkflowStatus } from "@/types";
import { hasRoute } from "@/config/nav";
import { SEVERITY_COLOR } from "@/config/theme";
import { severityOf } from "@/lib/domain";
import { titleCase } from "@/lib/format";
import { useThresholds } from "@/store";

export function PageHeader({ title, description, actions }: { title: string; description: string; actions?: ReactNode }) {
  return (
    <header className="relative mb-5 flex flex-wrap items-end justify-between gap-3">
      <div aria-hidden className="network-field pointer-events-none absolute -top-5 right-0 -z-10 h-24 w-1/2" />
      <div className="min-w-0">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 max-w-[70ch] text-muted-foreground">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Panel({
  title, description, actions, children, className, flush,
}: {
  title?: string; description?: string; actions?: ReactNode; children: ReactNode; className?: string; flush?: boolean;
}) {
  return (
    <section className={cn("min-w-0 rounded-lg border bg-surface", className)}>
      {title && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5">
          <div>
            <h2 className="text-[13px] font-semibold">{title}</h2>
            {description && <p className="text-xs text-muted-foreground">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      <div className={flush ? undefined : "p-4"}>{children}</div>
    </section>
  );
}

export function Tag({ color, children, className }: { color: string; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 rounded-sm border px-1.5 py-0.5 text-xs font-medium whitespace-nowrap", className)}
      style={{ borderColor: `${color}55`, backgroundColor: `${color}1a` }}
    >
      <span aria-hidden className="size-1.5 rounded-full" style={{ backgroundColor: color }} />
      {children}
    </span>
  );
}

export const SeverityBadge = ({ severity }: { severity: Severity }) => (
  <Tag color={SEVERITY_COLOR[severity]}>{titleCase(severity)}</Tag>
);

const STATUS_COLOR: Record<WorkflowStatus | TransactionStatus, string> = {
  new: "#22d3ee",
  investigating: "#8b6cf0",
  escalated: "#f2853d",
  resolved: "#34d399",
  closed: "#7c8aa5",
  cleared: "#34d399",
  flagged: "#d9a21b",
  held: "#f2853d",
  blocked: "#ef4f5f",
};

export const StatusBadge = ({ status }: { status: WorkflowStatus | TransactionStatus }) => (
  <Tag color={STATUS_COLOR[status]}>{titleCase(status)}</Tag>
);

export function RiskScore({ score }: { score: number }) {
  const severity = severityOf(score, useThresholds());
  return (
    <span className="inline-flex items-center gap-2" aria-label={`Risk ${score} of 100, ${severity}`}>
      <span className="w-6 text-right font-mono text-[13px] font-semibold tabular-nums">{score}</span>
      <span aria-hidden className="h-1.5 w-12 overflow-hidden rounded-full bg-accent">
        <span className="block h-full rounded-full" style={{ width: `${score}%`, backgroundColor: SEVERITY_COLOR[severity] }} />
      </span>
    </span>
  );
}

export const Mono = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span className={cn("font-mono text-[12.5px] whitespace-nowrap", className)}>{children}</span>
);

/** Renders plain text when the target page does not exist, so there are no dead links. */
export function TextLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  if (!hasRoute(`/${href.split(/[/?]/)[1]}`)) return <span className={className}>{children}</span>;
  return (
    <Link href={href} onClick={(e) => e.stopPropagation()} className={cn("text-primary underline-offset-4 hover:underline", className)}>
      {children}
    </Link>
  );
}

export function EmptyState({ title, hint, icon: Icon = Inbox, action }: { title: string; hint: string; icon?: LucideIcon; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
      <Icon aria-hidden className="size-6 text-muted-foreground" />
      <p className="font-medium">{title}</p>
      <p className="max-w-sm text-muted-foreground">{hint}</p>
      {action}
    </div>
  );
}

export function Fields({ items, columns = 2 }: { items: [label: string, value: ReactNode][]; columns?: 1 | 2 | 3 }) {
  return (
    <dl className={cn("grid gap-x-4 gap-y-3", columns === 2 && "grid-cols-2", columns === 3 && "grid-cols-2 sm:grid-cols-3")}>
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="mt-0.5 break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function FilterSelect({
  label, value, onChange, options, className,
}: {
  label: string; value: string; onChange: (value: string) => void;
  options: readonly (string | { value: string; label: string })[]; className?: string;
}) {
  return (
    <label className={cn("flex items-center gap-1.5 text-xs text-muted-foreground", className)}>
      <span className="whitespace-nowrap">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-8 min-w-0 rounded-md border border-input bg-raised px-2 text-[13px] text-foreground"
      >
        {options.map((option) => {
          const o = typeof option === "string" ? { value: option, label: titleCase(option) } : option;
          return <option key={o.value} value={o.value}>{o.label}</option>;
        })}
      </select>
    </label>
  );
}

export const SimulatedNote = ({ children = "Simulated demo data" }: { children?: ReactNode }) => (
  <span className="inline-flex items-center gap-1.5 rounded-sm border border-warning/40 bg-warning/10 px-2 py-1 text-xs text-warning">
    {children}
  </span>
);
