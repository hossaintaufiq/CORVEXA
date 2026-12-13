import type { Severity } from "@/types";

/** Categorical series colours. Order matters: validated for colour-vision separation on #111B2A. */
export const SERIES = ["#0f9bb8", "#8b6cf0", "#199e70", "#c07f0a", "#d55181"] as const;

export const SEVERITY_COLOR: Record<Severity, string> = {
  critical: "#ef4f5f",
  high: "#f2853d",
  medium: "#d9a21b",
  low: "#2fa87c",
};

export const CHART = {
  grid: "#1c2940",
  axis: "#8fa0bb",
  surface: "#111b2a",
};
