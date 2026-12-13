"use client";

import Image from "next/image";
import { TextLink } from "@/components/common/ui";
import { CLUSTERS, ENTITIES } from "@/data/mock";
import { isOpen } from "@/lib/domain";
import { formatCompactMoney } from "@/lib/format";
import { useStore } from "@/store";

/** The networks that currently hold the most open exposure. */
export function ThreatBanner() {
  const alerts = useStore((s) => s.alerts);
  const open = alerts.filter((a) => isOpen(a.status));
  const networks = Object.entries(CLUSTERS)
    .map(([key, name]) => {
      const members = ENTITIES.filter((e) => e.cluster === key);
      const own = open.filter((a) => members.some((m) => m.id === a.entityIds[0]));
      return {
        name,
        members: members.length,
        alerts: own.length,
        exposure: own.reduce((sum, a) => sum + a.amountUsd, 0),
        focus: [...members].sort((a, b) => b.riskScore - a.riskScore)[0].id,
      };
    })
    .filter((n) => n.alerts > 0)
    .sort((a, b) => b.exposure - a.exposure)
    .slice(0, 3);

  return (
    <section className="relative mb-4 overflow-hidden rounded-xl border bg-[#070d18]">
      <Image src="/brand/corvexa-hero.jpg" alt="" fill priority sizes="100vw" className="object-cover object-[70%_42%] opacity-80" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-[#080b12] via-[#080b12]/85 to-transparent" />
      <div className="relative p-5 sm:p-6">
        <h2 className="max-w-xl text-2xl font-semibold tracking-tight sm:text-[28px]">
          {networks.length ? `${networks.length} connected networks need review` : "No open network activity"}
        </h2>
        <p className="mt-1 max-w-lg text-muted-foreground">
          Discover connections, expose patterns, understand risk. Ranked by open alert value across all dates.
        </p>
        <ul className="mt-4 max-w-2xl divide-y divide-border/70 rounded-lg border bg-background/70 backdrop-blur">
          {networks.map((n) => (
            <li key={n.name} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2">
              <span className="min-w-40 flex-1 font-medium">{n.name}</span>
              <span className="text-muted-foreground">{n.members} entities, {n.alerts} open alerts</span>
              <span className="w-16 text-right font-mono font-semibold">{formatCompactMoney(n.exposure)}</span>
              <TextLink href={`/graph?focus=${n.focus}`} className="text-[13px]">Trace network</TextLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
