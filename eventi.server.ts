export type RisultatoFinestraEventi = {
  archive: Array<{
    id: string;
    titolo: string;
    inizio: string | null;
    inizioUtcMin: string;
    comune: string | null;
    luogo: null;
    immagine: string | null;
    status: string | null;
    isArchive: true;
  }>;
  upcoming: Array<{
    id: string;
    titolo: string;
    inizio: string | null;
    inizioUtcMin: string;
    comune: string | null;
    luogo: null;
    immagine: string | null;
    status: string | null;
    isArchive: false;
  }>;
  meta: {
    limitePerBlocco: number;
    archiveTotalCount: number;
    upcomingTotalCount: number;
    archiveHasMore: boolean;
    upcomingHasMore: boolean;
  };
};

const LIMITE_BLOCCO_EVENTI = 1000;

export async function leggiFinestraEventi1000(): Promise<RisultatoFinestraEventi> {
  const supabase = getSupabaseServerClient();
  const to = LIMITE_BLOCCO_EVENTI - 1;

  const [archiveRes, upcomingRes] = await Promise.all([
    // Archivio: i 1000 più recenti tra quelli passati (andando indietro da oggi)
    supabase
      .from("Eventi_archive")
      .select("id, Titolo, inizio, inizio_utc_min, comune, immagine, status, is_archive", {
        count: "exact",
      })
      .order("inizio_ts", { ascending: false, nullsFirst: false })
      .order("id", { ascending: false })
      .range(0, to),

    // Futuri: i 1000 più vicini a oggi (andando avanti)
    supabase
      .from("Eventi_upcoming")
      .select("id, Titolo, inizio, inizio_utc_min, comune, immagine, status, is_archive", {
        count: "exact",
      })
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

  const mappaRiga = (r: any, isArchive: boolean) => ({
    id: String(r.id),
    titolo: String(r.Titolo ?? "").trim(),
    inizio: r.inizio ?? null,
    inizioUtcMin: String(r.inizio_utc_min ?? ""),
    comune: r.comune ?? null,
    luogo: null as null,
    immagine:
      typeof r.immagine === "string" && r.immagine.trim().length > 0
        ? r.immagine.trim()
        : null,
    status: r.status ?? null,
    isArchive,
  });

  const archiveRows = archiveRes.data ?? [];
  const upcomingRows = upcomingRes.data ?? [];

  const archiveTotalCount = archiveRes.count ?? archiveRows.length;
  const upcomingTotalCount = upcomingRes.count ?? upcomingRows.length;

  return {
    archive: archiveRows.map((r) => mappaRiga(r, true)),
    upcoming: upcomingRows.map((r) => mappaRiga(r, false)),
    meta: {
      limitePerBlocco: LIMITE_BLOCCO_EVENTI,
      archiveTotalCount,
      upcomingTotalCount,
      archiveHasMore: archiveRows.length < archiveTotalCount,
      upcomingHasMore: upcomingRows.length < upcomingTotalCount,
    },
  };
}
