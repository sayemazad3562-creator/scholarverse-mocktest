import { query } from "./db";

export type SettingsMap = Record<string, string>;

let cache: { data: SettingsMap; ts: number } | null = null;
const CACHE_MS = 5000; // small cache to avoid hammering DB on high-traffic pages

export async function getSettings(force = false): Promise<SettingsMap> {
  if (!force && cache && Date.now() - cache.ts < CACHE_MS) {
    return cache.data;
  }
  const rows = await query<{ key: string; value: string }>(
    "SELECT key, value FROM settings"
  );
  const map: SettingsMap = {};
  for (const r of rows) map[r.key] = r.value;
  cache = { data: map, ts: Date.now() };
  return map;
}

export async function setSetting(key: string, value: string) {
  await query(
    `INSERT INTO settings (key, value, updated_at) VALUES ($1, $2, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [key, value]
  );
  cache = null;
}

export async function setSettings(entries: SettingsMap) {
  for (const [k, v] of Object.entries(entries)) {
    await setSetting(k, v);
  }
}

export interface Tier {
  label: string;
  amount: number;
  upTo: number | null; // null = unlimited (last tier)
}

export function getTiers(s: SettingsMap): Tier[] {
  const tier1Limit = parseInt(s.tier1_limit ?? "100", 10);
  const tier1Amount = parseInt(s.tier1_amount ?? "690", 10);
  const tier2Limit = parseInt(s.tier2_limit ?? "1000", 10);
  const tier2Amount = parseInt(s.tier2_amount ?? "1190", 10);
  const tier3Amount = parseInt(s.tier3_amount ?? "1990", 10);
  return [
    { label: `First ${tier1Limit}`, amount: tier1Amount, upTo: tier1Limit },
    { label: `${tier1Limit + 1} – ${tier2Limit}`, amount: tier2Amount, upTo: tier2Limit },
    { label: `${tier2Limit + 1}+`, amount: tier3Amount, upTo: null },
  ];
}

/**
 * Determine the tier & price for the NEXT registration, based on how many
 * confirmed registrations already exist (confirmedCount = count BEFORE this one).
 */
export function tierForPosition(position: number, s: SettingsMap): Tier {
  const tiers = getTiers(s);
  for (const t of tiers) {
    if (t.upTo === null || position <= t.upTo) return t;
  }
  return tiers[tiers.length - 1];
}
