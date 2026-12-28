import { queryOptions } from "@tanstack/react-query";
import { createClient } from "@supabase/supabase-js";

const DEFAULT_SUPABASE_URL = "https://ovirhavzjzmbnirouono.supabase.co";
const DEFAULT_PUBLISHABLE_KEY = "sb_publishable_T_checK5L1b69nhvxEecwg_MAYGLT0V";

const COLONNE_EVENTI =
  "id, Titolo, descrizione, inizio, fine, comune, categoria, luogo, immagine, status" as const;

export type RigaEvento = {
  id: string;
  Titolo: string | null;
  titolo: string;
  descrizione: string | null;
  inizio: string;
  fine: string | null;
  comune: string | null;
  categoria: string | null;
  luogo: string | null;
  immagine: string | null;
  in_evidenza: boolean;
  inEvidenza: boolean;
  status: string;
};

export async function leggiEventiApprovati(): Promise<RigaEvento[]> {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const url = env?.["VITE_SUPABASE_URL"] ?? DEFAULT_SUPABASE_URL;
  const key =
    env?.["VITE_SUPABASE_PUBLISHABLE_KEY"] ??
    env?.["VITE_SUPABASE_ANON_KEY"] ??
    DEFAULT_PUBLISHABLE_KEY;

  const supabase = createClient(url, key, {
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
    .from("Eventi")
    .select(COLONNE_EVENTI)
    .in("status", ["approved", "published"])
    .order("inizio", { ascending: false, nullsFirst: false })
    .limit(2000);

  if (error) {
    console.error(`[eventi] lettura fallita: ${error.code} ${error.message}`);
    return [];
  }

  return (data ?? []).map((r) => {
    const titoloPulito = (r.Titolo ?? "").trim() || "Evento senza titolo";
    return {
      id: String(r.id),
      Titolo: r.Titolo ?? null,
      titolo: titoloPulito,
      descrizione: r.descrizione ?? null,
      inizio: r.inizio ?? "",
      fine: r.fine ?? null,
      comune: r.comune ?? null,
      categoria: r.categoria ?? null,
      luogo: r.luogo ?? null,
      immagine: r.immagine && r.immagine.trim() !== "" ? r.immagine : null,
      in_evidenza: false,
      inEvidenza: false,
      status: String(r.status ?? ""),
    };
  });
}

export const eventiPubbliciQuery = () =>
  queryOptions({
    queryKey: ["eventi-pubblici"],
    queryFn: leggiEventiApprovati,
    staleTime: 60_000,
  });
