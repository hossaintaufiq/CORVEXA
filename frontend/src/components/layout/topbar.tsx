"use client";

import { useRouter } from "next/navigation";
import { Bell, CalendarDays, Menu, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { hasRoute } from "@/config/nav";
import { ENTITIES, TRANSACTIONS } from "@/data/mock";
import type { DateRange } from "@/lib/domain";
import { formatDateTime } from "@/lib/format";
import { useStore } from "@/store";
import { Brand, NavLinks, UserCard } from "./sidebar";

interface Hit {
  id: string;
  label: string;
  kind: string;
  href: string;
}

function GlobalSearch() {
  const router = useRouter();
  const cases = useStore((s) => s.cases);
  const alerts = useStore((s) => s.alerts);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const index = useMemo<Hit[]>(() => {
    const hits: Hit[] = [
      ...ENTITIES.map((e) => ({ id: e.id, label: e.label, kind: e.type, href: `/entities?id=${e.id}` })),
      ...alerts.map((a) => ({ id: a.id, label: a.reason, kind: "alert", href: `/alerts?id=${a.id}` })),
      ...cases.map((c) => ({ id: c.id, label: c.title, kind: "case", href: `/investigations/${c.id}` })),
      ...TRANSACTIONS.map((t) => ({ id: t.id, label: `${t.senderId} to ${t.receiverId}`, kind: "transaction", href: `/transactions?id=${t.id}` })),
    ];
    // Only offer results whose page exists.
    return hits.filter((h) => hasRoute(`/${h.href.split(/[/?]/)[1]}`));
  }, [alerts, cases]);

  const needle = query.trim().toLowerCase();
  const results = needle
    ? index.filter((h) => `${h.id} ${h.label} ${h.kind}`.toLowerCase().includes(needle)).slice(0, 8)
    : [];

  const go = (hit: Hit) => {
    setOpen(false);
    setQuery("");
    input.current?.blur();
    router.push(hit.href);
  };

  return (
    <div className="relative min-w-0 flex-1 md:max-w-md">
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
      <Input
        ref={input}
        value={query}
        role="combobox"
        aria-expanded={open && needle.length > 0}
        aria-controls="global-search-results"
        aria-label="Search entities, transactions, alerts and cases"
        placeholder="Search IDs, entities, cases  (Ctrl K)"
        className="h-8 pl-8"
        onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(0); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(i + 1, results.length - 1)); }
          if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
          if (e.key === "Enter" && results[active]) go(results[active]);
          if (e.key === "Escape") setOpen(false);
        }}
      />
      {open && needle && (
        <ul id="global-search-results" role="listbox" className="absolute top-10 right-0 left-0 z-40 overflow-hidden rounded-lg border bg-raised shadow-xl">
          {results.length === 0 && <li className="p-3 text-muted-foreground">Nothing matches “{query}”.</li>}
          {results.map((hit, i) => (
            <li key={hit.id} role="option" aria-selected={i === active}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => go(hit)} className={cn("flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-accent", i === active && "bg-accent")}>
                <span className="font-mono text-xs text-primary">{hit.id}</span>
                <span className="min-w-0 flex-1 truncate">{hit.label}</span>
                <span className="text-xs text-muted-foreground">{hit.kind}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const PRESETS: { value: DateRange["preset"]; label: string }[] = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "custom", label: "Custom range" },
];

function DateRangeSelector() {
  const range = useStore((s) => s.dateRange);
  const setRange = useStore((s) => s.setDateRange);
  const set = (patch: Partial<DateRange>) => setRange({ ...range, ...patch });
  return (
    <div className="flex items-center gap-1.5">
      <CalendarDays aria-hidden className="hidden size-4 text-muted-foreground sm:block" />
      <select aria-label="Date range" value={range.preset} onChange={(e) => set({ preset: e.target.value as DateRange["preset"] })} className="h-8 rounded-md border border-input bg-raised px-2 text-[13px]">
        {PRESETS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
      </select>
      {range.preset === "custom" && (
        <>
          {(["from", "to"] as const).map((edge) => (
            <input key={edge} type="date" aria-label={`Range ${edge}`} value={range[edge] ?? ""} onChange={(e) => set({ [edge]: e.target.value })} className="h-8 rounded-md border border-input bg-raised px-2 text-[13px]" />
          ))}
        </>
      )}
    </div>
  );
}

function NotificationCenter() {
  const router = useRouter();
  const items = useStore((s) => s.notifications);
  const markRead = useStore((s) => s.markNotificationsRead);
  const criticalOnly = useStore((s) => s.settings.alerts.criticalOnly);
  const alerts = useStore((s) => s.alerts);
  const threshold = useStore((s) => s.settings.thresholds.critical);
  const shown = criticalOnly
    ? items.filter((n) => alerts.some((a) => n.title.includes(a.id) && a.riskScore >= threshold))
    : items;
  const unread = shown.filter((n) => !n.read).length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="relative" aria-label={`Notifications, ${unread} unread`} />}>
        <Bell />
        {unread > 0 && <span className="absolute top-1 right-1 grid min-w-3.5 place-items-center rounded-full bg-critical px-0.5 text-[10px] font-semibold text-background">{unread}</span>}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Notifications</DropdownMenuLabel>
          {shown.length === 0 && <p className="px-2 py-3 text-muted-foreground">You&apos;re up to date.</p>}
          {shown.slice(0, 6).map((n) => (
            <DropdownMenuItem key={n.id} onClick={() => router.push(hasRoute(`/${n.href.split(/[/?]/)[1]}`) ? n.href : "/")} className="items-start gap-2">
              <span aria-hidden className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-primary")} />
              <span className="min-w-0">
                <span className="block font-medium">{n.title}</span>
                <span className="block text-xs text-muted-foreground">{n.body}</span>
                <span className="block text-xs text-muted-foreground">{formatDateTime(n.at)}</span>
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={!unread} onClick={markRead}>Mark all as read</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ProfileMenu() {
  const router = useRouter();
  const profile = useStore((s) => s.settings.profile);
  const reset = useStore((s) => s.resetDemo);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="rounded-full bg-violet-brand/25 text-xs font-semibold" aria-label="Account menu" />}>
        {profile.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{profile.name}<br />{profile.email}</DropdownMenuLabel>
          {hasRoute("/settings") && <DropdownMenuItem onClick={() => router.push("/settings")}>Settings</DropdownMenuItem>}
          {hasRoute("/audit") && <DropdownMenuItem onClick={() => router.push("/audit")}>Audit trail</DropdownMenuItem>}
          <DropdownMenuItem variant="destructive" onClick={reset}>Reset demo data</DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MobileNav() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open navigation">
        <Menu />
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="gap-0 bg-sidebar">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <Brand />
          <NavLinks onNavigate={() => setOpen(false)} />
          <UserCard />
        </SheetContent>
      </Sheet>
    </>
  );
}

export function Topbar() {
  const environment = useStore((s) => s.environment);
  const setEnvironment = useStore((s) => s.setEnvironment);
  return (
    <header className="sticky top-0 z-30 border-b bg-sidebar/95 backdrop-blur">
      <div className="flex h-14 items-center gap-2 px-3 sm:px-5">
        <MobileNav />
        <GlobalSearch />
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-1.5 text-xs text-muted-foreground xl:flex">
            <span aria-hidden className="size-2 rounded-full bg-success" /> Demo engine ready
          </span>
          <select aria-label="Environment" value={environment} onChange={(e) => setEnvironment(e.target.value as "DEMO" | "LOCAL")} className="h-8 rounded-md border border-warning/50 bg-warning/10 px-2 text-xs font-semibold text-warning">
            <option value="DEMO">DEMO</option>
            <option value="LOCAL">LOCAL</option>
          </select>
          <div className="hidden md:block"><DateRangeSelector /></div>
          <NotificationCenter />
          <ProfileMenu />
        </div>
      </div>
      <div className="flex border-t px-3 py-1.5 md:hidden"><DateRangeSelector /></div>
      <p role="status" className="border-t bg-warning/[0.07] px-3 py-1 text-xs text-warning sm:px-5">
        {environment === "DEMO"
          ? "DEMO environment. All people, accounts and transactions are synthetic."
          : "LOCAL selected. No local data source is connected, so synthetic demo data is still shown."}
      </p>
    </header>
  );
}
