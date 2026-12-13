import type { Entity, EntityType } from "@/types";
import { createRng, daysAgo } from "./base";

export const REGIONS = [
  "North America",
  "Latin America",
  "Western Europe",
  "Eastern Europe",
  "Africa",
  "Middle East",
  "South Asia",
  "East Asia",
  "Oceania",
] as const;

export const CLUSTERS: Record<string, string> = {
  harbor: "Harbor funnel",
  loop: "Meridian loop",
  takeover: "Lantern takeover",
  testing: "Pixelmart burst",
  identity: "Quill identities",
};

type Seed = [id: string, label: string, cluster?: string, indicators?: string[]];

const rng = createRng(11);

const build = (type: EntityType, seeds: Seed[]): Entity[] =>
  seeds.map(([id, label, cluster, indicators = []]) => ({
    id,
    type,
    label,
    cluster,
    indicators,
    region: rng.pick(REGIONS),
    firstSeen: daysAgo(rng.int(95, 700)),
    riskScore: 0, // computed from activity in ./index.ts
  }));

const BACKGROUND = [
  "Aster", "Birch", "Cedar", "Dune", "Ember", "Fjord", "Grove",
  "Heron", "Isle", "Juniper", "Kestrel", "Larch", "Moss", "Nettle",
];

export const BACKGROUND_ACCOUNT_IDS = BACKGROUND.map((_, i) => `ACC-${1017 + i}`);
export const BACKGROUND_DEVICE_IDS = BACKGROUND.map((_, i) => `DEV-${2010 + i}`);

export const SEED_ENTITIES: Entity[] = [
  ...build("account", [
    ["ACC-1001", "Checking · 4471", "harbor", ["Rapid pass-through"]],
    ["ACC-1002", "Checking · 9020", "harbor", ["Rapid pass-through"]],
    ["ACC-1003", "Savings · 1188", "harbor"],
    ["ACC-1004", "Checking · 6635", "harbor"],
    ["ACC-1005", "Wallet · 3012", "harbor"],
    ["ACC-1006", "Business · 7741", "loop", ["Cyclic transfers"]],
    ["ACC-1007", "Business · 2290", "loop", ["Cyclic transfers"]],
    ["ACC-1008", "Business · 5503", "loop", ["Cyclic transfers"]],
    ["ACC-1009", "Checking · 8814", "takeover", ["New device observed"]],
    ["ACC-1010", "Wallet · 0457", "takeover", ["Onward transfers"]],
    ["ACC-1011", "Card · 6620", "testing"],
    ["ACC-1012", "Card · 1934", "testing"],
    ["ACC-1013", "Card · 7058", "testing"],
    ["ACC-1014", "Checking · 2201", "identity"],
    ["ACC-1015", "Checking · 2202", "identity"],
    ["ACC-1016", "Checking · 2207", "identity"],
    ...BACKGROUND.map((name, i): Seed => [`ACC-${1017 + i}`, `${name} account`]),
  ]),
  ...build("person", [
    ["PER-6001", "R. Vale (synthetic)", "harbor"],
    ["PER-6002", "M. Okoro (synthetic)", "harbor"],
    ["PER-6003", "L. Harrow (synthetic)", "loop"],
    ["PER-6004", "D. Sorel (synthetic)", "takeover"],
    ["PER-6005", "K. Quill (synthetic)", "identity"],
    ["PER-6006", "K. Quell (synthetic)", "identity"],
    ["PER-6007", "C. Quall (synthetic)", "identity"],
  ]),
  ...build("device", [
    ["DEV-2001", "Android · fp 9a3f", "harbor", ["Used by 5 accounts"]],
    ["DEV-2002", "Linux browser · fp c114", "takeover", ["Unrecognised device"]],
    ["DEV-2003", "Emulator · fp 77be", "testing", ["Emulator signature", "Used by 3 accounts"]],
    ["DEV-2004", "iPhone · fp 01d2", "takeover"],
    ["DEV-2005", "Windows · fp 4e90", "loop", ["Used by 3 accounts"]],
    ["DEV-2006", "Android · fp b552", "identity", ["Used by 3 accounts"]],
    ...BACKGROUND.map((name, i): Seed => [`DEV-${2010 + i}`, `${name} device`]),
  ]),
  ...build("merchant", [
    ["MER-4001", "Pixelmart Digital", "testing", ["Authorisation burst"]],
    ["MER-4002", "Northwind Grocers"],
    ["MER-4003", "Beacon Travel"],
    ["MER-4004", "Copperline Hardware"],
    ["MER-4005", "Orbit Streaming"],
    ["MER-4006", "Fable Furnishings"],
  ]),
  ...build("beneficiary", [
    ["BEN-3001", "Tidewater Holdings", "harbor", ["Fan-in from 5+ accounts"]],
    ["BEN-3002", "Greyfen Transfer Co", "takeover", ["New payee"]],
    ["BEN-3003", "Osprey Ventures", "identity"],
    ["BEN-3004", "Municipal Utilities"],
    ["BEN-3005", "Campus Tuition Office"],
  ]),
  ...build("address", [
    ["ADR-8001", "14 Sample Wharf, Unit 3", "loop", ["Shared by 3 accounts"]],
    ["ADR-8002", "200 Placeholder Ave", "identity", ["Shared by 2 profiles"]],
  ]),
  ...build("email", [
    ["EML-8101", "quill.fam@example.com", "identity", ["Shared by 2 profiles"]],
    ["EML-8102", "ops@example.org", "harbor"],
  ]),
  ...build("phone", [
    ["PHN-8201", "+1 555-0142", "harbor", ["Shared by 2 holders"]],
    ["PHN-8202", "+1 555-0188", "identity", ["Shared by 3 profiles"]],
  ]),
];
