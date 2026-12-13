"use client";

import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown, Search } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "@/store";
import { EmptyState } from "./ui";

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
  align?: "right";
  /** Hide on narrow screens. */
  optional?: boolean;
}

export function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative min-w-52 flex-1 sm:max-w-xs">
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
      <Input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="h-8 pl-8" />
    </div>
  );
}

export const Toolbar = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-2 border-b p-3">{children}</div>
);

export function DataTable<T>({
  rows, columns, rowKey, onRowClick, selectedKey, pageSize = 10, initialSort, caption,
}: {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  selectedKey?: string;
  pageSize?: number;
  initialSort?: { key: string; desc: boolean };
  caption: string;
}) {
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(0);
  const compact = useStore((s) => s.settings.display.compactTables);

  const column = columns.find((c) => c.key === sort?.key);
  const sorted = column?.sortValue
    ? [...rows].sort((a, b) => {
        const x = column.sortValue!(a);
        const y = column.sortValue!(b);
        const order = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
        return sort!.desc ? -order : order;
      })
    : rows;

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  // Clamp during render so filtering never leaves an empty page.
  const current = Math.min(page, pages - 1);
  const visible = sorted.slice(current * pageSize, (current + 1) * pageSize);

  return (
    <div>
      <div className="scrollbar-thin overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b">
              {columns.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={sort?.key === c.key ? (sort.desc ? "descending" : "ascending") : undefined}
                  className={cn("px-3 py-2 text-xs font-medium whitespace-nowrap text-muted-foreground", c.align === "right" && "text-right", c.optional && "hidden 2xl:table-cell")}
                >
                  {c.sortValue ? (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 hover:text-foreground"
                      onClick={() => setSort({ key: c.key, desc: sort?.key === c.key ? !sort.desc : true })}
                    >
                      {c.header}
                      {sort?.key !== c.key ? <ChevronsUpDown className="size-3 opacity-50" /> : sort.desc ? <ArrowDown className="size-3" /> : <ArrowUp className="size-3" />}
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => {
              const key = rowKey(row);
              return (
                <tr
                  key={key}
                  tabIndex={onRowClick ? 0 : undefined}
                  aria-selected={selectedKey === key || undefined}
                  onClick={onRowClick && (() => onRowClick(row))}
                  onKeyDown={onRowClick && ((e) => {
                    if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      onRowClick(row);
                    }
                  })}
                  className={cn("border-b border-border/60 last:border-0", onRowClick && "cursor-pointer transition-colors hover:bg-raised", selectedKey === key && "bg-accent")}
                >
                  {columns.map((c) => (
                    <td key={c.key} className={cn("px-3 align-middle", compact ? "py-1" : "py-2.5", c.align === "right" && "text-right", c.optional && "hidden 2xl:table-cell")}>
                      {c.render(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {rows.length === 0 ? (
        <EmptyState title="No matching records" hint="Clear the search, loosen a filter or widen the date range." />
      ) : (
        <div className="flex items-center justify-between gap-2 border-t px-3 py-2 text-xs text-muted-foreground">
          <span aria-live="polite">
            {current * pageSize + 1}–{current * pageSize + visible.length} of {rows.length}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon-sm" disabled={current === 0} onClick={() => setPage(current - 1)} aria-label="Previous page">
              <ChevronLeft />
            </Button>
            <span>Page {current + 1} of {pages}</span>
            <Button variant="outline" size="icon-sm" disabled={current >= pages - 1} onClick={() => setPage(current + 1)} aria-label="Next page">
              <ChevronRight />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
