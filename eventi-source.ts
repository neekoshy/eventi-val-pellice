import { queryOptions } from "@tanstack/react-query";

import type { Evento } from "./eventi";
import { getEventiApprovati } from "./eventi.functions";

export type RigaEvento = {
  id: string;
  Titolo: string | null;
  descrizione: string | null;
  inizio: string | null;
  fine: string | null;
  comune: string | null;
  categoria: string | null;
  luogo: string | null;
  immagine: string | null;
  in_evidenza: boolean;
  status: string;
};

export function righeAEventi(righe: RigaEvento[]): Evento[] {
  const eventi: Evento[] = [];
  for (const r of righe) {
    if (r.status !== "published" || !r.inizio) continue;
    eventi.push({
      id: String(r.id),
      titolo: r.Titolo?.trim() || "Evento senza titolo",
      descrizione: r.descrizione,
      inizio: r.inizio,
      fine: r.fine,
      comune: r.comune,
      categoria: r.categoria,
      luogo: r.luogo,
      immagine: r.immagine,
      inEvidenza: r.in_evidenza,
    });
  }
  return eventi;
}

function oggiInRoma(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Rome" });
}

function isEventoAttivoOFuturo(evento: Evento, oggi: string): boolean {
  const riferimento = evento.fine || evento.inizio;
  if (!riferimento) return false;
  const dataRiferimento = String(riferimento).slice(0, 10);
  return dataRiferimento >= oggi;
}

export async function caricaEventiPubblici(): Promise<Evento[]> {
  const eventi = righeAEventi(await getEventiApprovati());
  const oggi = oggiInRoma();
  return eventi.filter((evento) => isEventoAttivoOFuturo(evento, oggi));
}

export const eventiPubbliciQuery = queryOptions({
  queryKey: ["eventi", "pubblici"],
  queryFn: caricaEventiPubblici,
  staleTime: 60_000,
});
