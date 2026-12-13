"use client";

import { Mono, RiskScore } from "@/components/common/ui";
import { Checkbox } from "@/components/ui/checkbox";
import { isOpen } from "@/lib/domain";
import { useStore } from "@/store";

export function AlertPicker({ selected, onChange, exclude = [] }: { selected: string[]; onChange: (ids: string[]) => void; exclude?: string[] }) {
  const alerts = useStore((s) => s.alerts);
  const options = alerts.filter((a) => isOpen(a.status) && !exclude.includes(a.id));
  return (
    <fieldset>
      <legend className="mb-1 text-xs text-muted-foreground">Alerts to attach ({selected.length} selected)</legend>
      <div className="scrollbar-thin max-h-48 divide-y divide-border/60 overflow-y-auto rounded-md border">
        {options.length === 0 && <p className="p-3 text-muted-foreground">No open alerts left to attach.</p>}
        {options.map((a) => (
          <label key={a.id} className="flex cursor-pointer items-center gap-2 px-2.5 py-1.5 hover:bg-raised">
            <Checkbox checked={selected.includes(a.id)} onCheckedChange={(v) => onChange(v === true ? [...selected, a.id] : selected.filter((id) => id !== a.id))} />
            <Mono>{a.id}</Mono>
            <span className="min-w-0 flex-1 truncate text-xs">{a.reason}</span>
            <RiskScore score={a.riskScore} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
