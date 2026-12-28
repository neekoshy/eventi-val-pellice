import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

import type { RigaEvento } from "./eventi-source";

const DEFAULT_SUPABASE_URL = "https://ovirhavzjzmbnirouono.supabase.co";
const DEFAULT_PUBLISHABLE_KEY = "sb_publishable_T_checK5L1b69nhvxEecwg_MAYGLT0V";

const COLONNE_EVENTI =
  "id, Titolo, descrizione, inizio, fine, comune, categoria, luogo, immagine, status" as const;

export async function leggiEventiApprovati(): Promise<RigaEvento[]> {
  const url =
    process.env["SUPABASE_URL"] ??
    process.env["VITE_SUPABASE_URL"] ??
    DEFAULT_SUPABASE_URL;
  const key =
    process.env["SUPABASE_PUBLISHABLE_KEY"] ??
    process.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ??
    process.env["VITE_SUPABASE_ANON_KEY"] ??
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
    .from("Eventi" as any)
    .select(COLONNE_EVENTI)
    .in("status", ["approved", "published"])
    .order("inizio", { ascending: false, nullsFirst: false })
    .limit(2000);

  if (error) {
    console.error(`[eventi] lettura fallita: ${error.code} ${error.message}`);
    return [];
  }

  return ((data ?? []) as any[]).map((r) => ({
    id: r.id,
    Titolo: r.Titolo ?? null,
    descrizione: r.descrizione ?? null,
    inizio: r.inizio ?? "",
    fine: r.fine ?? null,
    comune: r.comune ?? null,
    categoria: r.categoria ?? null,
    luogo: r.luogo ?? null,
    immagine: r.immagine ?? null,
    in_evidenza: false,
    status: r.status,
  }));
}
