import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import type { RigaEvento } from "./eventi-source";

const DEFAULT_SUPABASE_URL = "https://ovirhavzjzmbnirouono.supabase.co";
const DEFAULT_PUBLISHABLE_KEY = "sb_publishable_T_checK5L1b69nhvxEecwg_MAYGLT0V";

const COLONNE_EVENTI =
  "id, Titolo, descrizione, inizio, fine, comune, categoria, luogo, immagine, status" as const;

function leggiEnv(nome: string): string | undefined {
  const viteEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  if (viteEnv?.[nome]) return viteEnv[nome];
  if (typeof process !== "undefined" && process.env?.[nome]) return process.env[nome];
  return undefined;
}

export async function leggiEventiApprovati(): Promise<RigaEvento[]> {
  const url =
    leggiEnv("VITE_SUPABASE_URL") ??
    leggiEnv("SUPABASE_URL") ??
    DEFAULT_SUPABASE_URL;
  const key =
    leggiEnv("VITE_SUPABASE_PUBLISHABLE_KEY") ??
    leggiEnv("VITE_SUPABASE_ANON_KEY") ??
    leggiEnv("SUPABASE_PUBLISHABLE_KEY") ??
    DEFAULT_PUBLISHABLE_KEY;

  if (!url || !key) {
    console.error("[eventi] configurazione Supabase mancante");
    return [];
  }

  const supabase = createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });

  const { data, error } = await supabase
    .from("Eventi" as never)
    .select(COLONNE_EVENTI)
    .in("status", ["approved", "published"])
    .order("inizio", { ascending: false, nullsFirst: false })
    .limit(2000);

  if (error) {
    console.error(`[eventi] lettura fallita: ${error.code} ${error.message}`);
    return [];
  }

  const righe = (data ?? []) as Array<Record<string, unknown>>;
  return righe.map((r) => ({
    id: String(r["id"] ?? ""),
    Titolo: (r["Titolo"] as string | null) ?? null,
    titolo: String(r["Titolo"] ?? "").trim() || "Evento senza titolo",
    descrizione: (r["descrizione"] as string | null) ?? null,
    inizio: String(r["inizio"] ?? ""),
    fine: (r["fine"] as string | null) ?? null,
    comune: (r["comune"] as string | null) ?? null,
    categoria: (r["categoria"] as string | null) ?? null,
    luogo: (r["luogo"] as string | null) ?? null,
    immagine:
      typeof r["immagine"] === "string" && r["immagine"].trim() !== ""
        ? r["immagine"]
        : null,
    in_evidenza: false,
    inEvidenza: false,
    status: String(r["status"] ?? ""),
  }));
}

export function giornoKey(input: string | Date): string {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function spostaMese(mese: string, delta: number): string {
  const [anno, m] = mese.split("-").map(Number);
  const d = new Date(anno, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function titoloMese(mese: string, locale = "it-IT"): string {
  const [anno, m] = mese.split("-").map(Number);
  return new Date(anno, m - 1, 1).toLocaleDateString(locale, {
    month: "long",
    year: "numeric",
  });
}

export function formatDataLunga(input: string | Date, locale = "it-IT"): string {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function grigliaMese(mese: string): (string | null)[] {
  const [anno, m] = mese.split("-").map(Number);
  const primo = new Date(anno, m - 1, 1);
  const giorniNelMese = new Date(anno, m, 0).getDate();
  const offsetLunedi = (primo.getDay() + 6) % 7;

  const celle: (string | null)[] = Array(offsetLunedi).fill(null);
  for (let g = 1; g <= giorniNelMese; g++) {
    celle.push(`${mese}-${String(g).padStart(2, "0")}`);
  }
  return celle;
}

export function eventiPerGiorno<T extends { inizio: string }>(
  eventi: T[],
): Map<string, T[]> {
  const mappa = new Map<string, T[]>();
  for (const ev of eventi) {
    const key = giornoKey(ev.inizio);
    if (!key) continue;
    const lista = mappa.get(key) ?? [];
    lista.push(ev);
    mappa.set(key, lista);
  }
  return mappa;
}
