import { FolderSearch, LayoutDashboard, ShieldAlert, Waypoints, type LucideIcon } from "lucide-react";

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
];

export const hasRoute = (href: string) => NAV.some((item) => item.href === href);
