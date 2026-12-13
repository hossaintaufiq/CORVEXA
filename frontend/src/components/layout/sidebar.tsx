"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { NAV } from "@/config/nav";
import { useStore } from "@/store";

/** A crow's head drawn as a small graph: nodes joined into a beak and crest. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-8 shrink-0", className)} fill="none">
      <rect width="32" height="32" rx="7" fill="#0b1f2b" stroke="#22d3ee" strokeOpacity=".35" />
      <path d="M5 17 13 11 21 8 27 12 22 17 25 26 16 21 5 17M13 11l3 10M13 11l9 6M21 8l1 9M16 21l6-4" stroke="#22d3ee" strokeWidth="1.2" strokeLinejoin="round" />
      {[[5, 17], [13, 11], [21, 8], [27, 12], [22, 17], [16, 21], [25, 26]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.7" fill="#a5f3fc" />
      ))}
      <circle cx="19.5" cy="12.2" r="1.3" fill="#8b6cf0" />
    </svg>
  );
}

export function NavLinks({ collapsed, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="scrollbar-thin flex-1 space-y-0.5 overflow-y-auto p-2">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            title={collapsed ? label : undefined}
            className={cn(
              "relative flex h-9 items-center gap-2.5 rounded-md px-2.5 text-[13px] font-medium transition-colors",
              active ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-raised hover:text-foreground",
              collapsed && "justify-center px-0",
            )}
          >
            {active && <span aria-hidden className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-primary" />}
            <Icon aria-hidden className={cn("size-4 shrink-0", active && "text-primary")} />
            <span className={collapsed ? "sr-only" : "truncate"}>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function Brand({ collapsed }: { collapsed?: boolean }) {
  return (
    <Link href="/" className={cn("flex h-14 items-center gap-2.5 border-b px-3", collapsed && "justify-center px-0")}>
      <LogoMark />
      {!collapsed && (
        <span className="min-w-0 leading-tight">
          <span className="block text-sm font-semibold tracking-[0.14em]">CORVEXA</span>
          <span className="block truncate text-[11px] text-muted-foreground">Graph fraud intelligence</span>
        </span>
      )}
      {collapsed && <span className="sr-only">Corvexa overview</span>}
    </Link>
  );
}

export function UserCard({ collapsed }: { collapsed?: boolean }) {
  const profile = useStore((s) => s.settings.profile);
  const initials = profile.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className={cn("flex items-center gap-2.5 border-t p-3", collapsed && "justify-center px-0")}>
      <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-violet-brand/25 text-xs font-semibold">{initials}</span>
      <span className={cn("min-w-0 leading-tight", collapsed && "sr-only")}>
        <span className="block truncate text-[13px] font-medium">{profile.name}</span>
        <span className="block truncate text-xs text-muted-foreground">{profile.role}</span>
      </span>
    </div>
  );
}

export function Sidebar() {
  const collapsed = useStore((s) => s.sidebarCollapsed);
  const toggle = useStore((s) => s.toggleSidebar);
  return (
    <aside className={cn("sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-sidebar transition-[width] duration-200 lg:flex", collapsed ? "w-14" : "w-60")}>
      <Brand collapsed={collapsed} />
      <NavLinks collapsed={collapsed} />
      <div className={cn("flex p-2", collapsed ? "justify-center" : "justify-end")}>
        <Button variant="ghost" size="icon-sm" onClick={toggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
        </Button>
      </div>
      <UserCard collapsed={collapsed} />
    </aside>
  );
}
