import { FolderSearch, ArrowLeftRight, ChartColumn, Briefcase, Gauge, LayoutDashboard, ScrollText, Settings, ShieldAlert, Users, Waypoints, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/** Each feature adds its own entry, so navigation never points at a missing page. */
export const NAV: NavItem[] = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/alerts", label: "Fraud alerts", icon: ShieldAlert },
  { href: "/investigations", label: "Investigation workspace", icon: FolderSearch },
  { href: "/graph", label: "Graph explorer", icon: Waypoints },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/entities", label: "Entity intelligence", icon: Users },
  { href: "/analytics", label: "Risk analytics", icon: ChartColumn },
  { href: "/models", label: "Model performance", icon: Gauge },
  { href: "/cases", label: "Case management", icon: Briefcase },
  { href: "/audit", label: "Audit trail", icon: ScrollText },
  { href: "/settings", label: "Settings", icon: Settings },
];

export const hasRoute = (href: string) => NAV.some((item) => item.href === href);
