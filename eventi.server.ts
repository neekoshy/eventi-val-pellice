const BUDGET_TOTALE_EVENTI = 1000;

export async function leggiFinestraEventiBilanciata1000(): Promise<RisultatoFinestraEventi> {
  const supabase = getSupabaseServerClient();

  // 1. Oggi + futuri (priorità, fino a 1000)
  const upcomingRes = await supabase
    .from("Eventi_upcoming")
    .select("id, Titolo, inizio, inizio_utc_min, comune, immagine, status, is_archive", {
      count: "exact",
    })
    .order("inizio_ts", { ascending: true, nullsFirst: false })
    .order("id", { ascending: true })
    .range(0, BUDGET_TOTALE_EVENTI - 1);

  if (upcomingRes.error) {
    throw new Error(`Errore lettura Eventi_upcoming: ${upcomingRes.error.message}`);
  }

  const upcomingRows = upcomingRes.data ?? [];
  const upcomingTotalCount = upcomingRes.count ?? upcomingRows.length;

  // 2. Posti residui per l'archivio: 1000 - (eventi oggi + futuri caricati)
  const archiveLimit = Math.max(0, BUDGET_TOTALE_EVENTI - upcomingRows.length);

  let archiveRows: any[] = [];
  let archiveTotalCount = 0;

  if (archiveLimit > 0) {
    const archiveRes = await supabase
      .from("Eventi_archive")
      .select("id, Titolo, inizio, inizio_utc_min, comune, immagine, status, is_archive", {
        count: "exact",
      })
      .order("inizio_ts", { ascending: false, nullsFirst: false })
      .order("id", { ascending: false })
      .range(0, archiveLimit - 1);

    if (archiveRes.error) {
      throw new Error(`Errore lettura Eventi_archive: ${archiveRes.error.message}`);
    }

    archiveRows = archiveRes.data ?? [];
    archiveTotalCount = archiveRes.count ?? archiveRows.length;
  } else {
    // Se oggi+futuri saturano già i 1000 posti, chiedi solo il count esatto per il badge
    const countRes = await supabase
      .from("Eventi_archive")
      .select("id", { count: "exact", head: true });

    if (countRes.error) {
      throw new Error(`Errore conteggio Eventi_archive: ${countRes.error.message}`);
    }

    archiveTotalCount = countRes.count ?? 0;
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

  return {
    archive: archiveRows.map((r) => mappaRiga(r, true) as any),
    upcoming: upcomingRows.map((r) => mappaRiga(r, false) as any),
    meta: {
      limitePerBlocco: BUDGET_TOTALE_EVENTI,
      archiveTotalCount,
      upcomingTotalCount,
      archiveHasMore: archiveRows.length < archiveTotalCount,
      upcomingHasMore: upcomingRows.length < upcomingTotalCount,
    },
  };
}
