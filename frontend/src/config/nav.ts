import { LayoutDashboard, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/** Each feature adds its own entry, so navigation never points at a missing page. */
export const NAV: NavItem[] = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
];

export const hasRoute = (href: string) => NAV.some((item) => item.href === href);
