const date = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
const short = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", timeZone: "UTC" });
const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" });

export const formatDate = (iso: string) => date.format(new Date(iso));
export const formatShortDate = (iso: string) => short.format(new Date(iso));
export const formatDateTime = (iso: string) => `${date.format(new Date(iso))}, ${time.format(new Date(iso))} UTC`;

export const formatMoney = (value: number, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(value);

export const formatCompactMoney = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }).format(value);

export const formatNumber = (value: number) => new Intl.NumberFormat("en-US").format(value);
export const formatPercent = (ratio: number, places = 1) => `${(ratio * 100).toFixed(places)}%`;
export const titleCase = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);
