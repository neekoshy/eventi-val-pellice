import { getSupabaseServerClient } from "./supabase.server"; // adatta al tuo path reale

export type EventoFinestraItem = {
  id: string;
  titolo: string;
  inizio: string | null;
  inizioUtcMin: string;
  comune: string | null;
  luogo: null;
  immagine: string | null;
  status: string | null;
  isArchive: boolean;
};

export type RisultatoFinestraEventi = {
  archive: Array<EventoFinestraItem & { isArchive: true }>;
  upcoming: Array<EventoFinestraItem & { isArchive: false }>;
  meta: {
    limitePerBlocco: number;
    archiveTotalCount: number;
    upcomingTotalCount: number;
    archiveHasMore: boolean;
    upcomingHasMore: boolean;
  };
};

type RigaVistaEvento = {
  id: string | number;
  Titolo?: string | null;
  inizio?: string | null;
  inizio_utc_min?: string | null;
  comune?: string | null;
  immagine?: string | null;
  status?: string | null;
  is_archive?: boolean | null;
};

const LIMITE_BLOCCO_EVENTI = 1000;
const COLONNE_VISTA =
  "id, Titolo, inizio, inizio_utc_min, comune, immagine, status, is_archive";

function mappaRiga(r: RigaVistaEvento, isArchive: boolean): EventoFinestraItem {
  const immagineTrimmed =
    typeof r.immagine === "string" ? r.immagine.trim() : "";

  return {
    id: String(r.id),
    titolo: String(r.Titolo ?? "").trim(),
    inizio: r.inizio ?? null,
    inizioUtcMin: String(r.inizio_utc_min ?? ""),
    comune: r.comune ?? null,
    luogo: null,
    immagine: immagineTrimmed.length > 0 ? immagineTrimmed : null,
    status: r.status ?? null,
    isArchive,
  };
}

export async function leggiFinestraEventi1000(): Promise<RisultatoFinestraEventi> {
  const supabase = getSupabaseServerClient();
  const to = LIMITE_BLOCCO_EVENTI - 1;

  const [archiveRes, upcomingRes] = await Promise.all([
    supabase
      .from("Eventi_archive")
      .select(COLONNE_VISTA, { count: "exact" })
      .order("inizio_ts", { ascending: false, nullsFirst: false })
      .order("id", { ascending: false })
      .range(0, to),

    supabase
      .from("Eventi_upcoming")
      .select(COLONNE_VISTA, { count: "exact" })
      .order("inizio_ts", { ascending: true, nullsFirst: false })
      .order("id", { ascending: true })
      .range(0, to),
  ]);

  if (archiveRes.error) {
    throw new Error(`Errore lettura Eventi_archive: ${archiveRes.error.message}`);
  }
  if (upcomingRes.error) {
    throw new Error(`Errore lettura Eventi_upcoming: ${upcomingRes.error.message}`);
  }

  const archiveRows = (archiveRes.data ?? []) as RigaVistaEvento[];
  const upcomingRows = (upcomingRes.data ?? []) as RigaVistaEvento[];

  const archiveTotalCount = archiveRes.count ?? archiveRows.length;
  const upcomingTotalCount = upcomingRes.count ?? upcomingRows.length;

  return {
    archive: archiveRows.map((r) => mappaRiga(r, true) as EventoFinestraItem & { isArchive: true }),
    upcoming: upcomingRows.map((r) => mappaRiga(r, false) as EventoFinestraItem & { isArchive: false }),
    meta: {
      limitePerBlocco: LIMITE_BLOCCO_EVENTI,
      archiveTotalCount,
      upcomingTotalCount,
      archiveHasMore: archiveRows.length < archiveTotalCount,
      upcomingHasMore: upcomingRows.length < upcomingTotalCount,
    },
  };
}
