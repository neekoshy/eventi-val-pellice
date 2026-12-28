import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

import type { RigaEvento } from "./eventi-source";

const DEFAULT_SUPABASE_URL = "https://ovirhavzjzmbnirouono.supabase.co";
const DEFAULT_PUBLISHABLE_KEY = "sb_publishable_T_checK5L1b69nhvxEecwg_MAYGLT0V";

const COLONNE_EVENTS =
  "id, title, description, event_date, event_time, municipality, address, category, image_url, status, starts_at" as const;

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
    .from("events") // ⚠️ Se le tue 1.647 righe sono in "Eventi", qui va cambiato il mapping
    .select(COLONNE_EVENTS)
    .in("status", ["approved", "published"])
    .order("starts_at", { ascending: false, nullsFirst: false })
    .limit(2000);
  if (error) {
    console.error(`[eventi] lettura fallita: ${error.code} ${error.message}`);
    return [];
  }

  return (data ?? []).map((r) => ({
    id: r.id,
    Titolo: r.title,
    descrizione: r.description,
    inizio: r.starts_at ?? (r.event_date ? `${r.event_date}T00:00:00+01:00` : ""),
    fine: null,
    comune: r.municipality,
    categoria: r.category,
    luogo: r.address,
    immagine: r.image_url,
    in_evidenza: false,
    status: r.status,
  }));
}
