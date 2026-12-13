"use client";

import { ANALYSTS } from "@/data/mock/base";
import { FilterSelect } from "./ui";

export function AnalystSelect({ value, onChange, label = "Analyst" }: { value?: string; onChange: (id?: string) => void; label?: string }) {
  return (
    <FilterSelect
      label={label}
      value={value ?? ""}
      onChange={(v) => onChange(v || undefined)}
      options={[{ value: "", label: "Unassigned" }, ...ANALYSTS.map((a) => ({ value: a.id, label: a.name }))]}
    />
  );
}
