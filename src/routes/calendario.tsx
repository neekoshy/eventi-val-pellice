import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { EventCard, NessunEvento } from "@/components/event-card";
import { cn } from "@/lib/utils";
import {
  eventiPerGiorno,
  formatDataLunga,
  giornoKey,
  grigliaMese,
  spostaMese,
  titoloMese,
} from "@/lib/eventi";
import { eventiPubbliciQuery } from "@/lib/eventi-source";

const TITOLO = "Calendario eventi — Val Pellice Eventi";
const DESCRIZIONE =
  "Il calendario degli eventi della Val Pellice: sfoglia i mesi e scopri cosa c'è in programma giorno per giorno.";
const GIORNI = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];

type RicercaCalendario = { mese?: string; giorno?: string };

export const Route = createFileRoute("/calendario")({
  validateSearch: (s: Record<string, unknown>): RicercaCalendario => {
    const ricerca: RicercaCalendario = {};
    const mese = s["mese"];
    const giorno = s["giorno"];
    if (typeof mese === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(mese)) ricerca.mese = mese;
    if (typeof giorno === "string" && /^\d{4}-\d{2}-\d{2}$/.test(giorno)) ricerca.giorno = giorno;
    return ricerca;
  },
  head: () => ({
    meta: [
      { title: TITOLO },
      { name: "description", content: DESCRIZIONE },
      { property: "og:title", content: TITOLO },
      { property: "og:description", content: DESCRIZIONE },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CalendarioPage,
});

function CalendarioPage() {
  const { data: eventi = [], isPending } = useQuery(eventiPubbliciQuery());
  const ricerca = Route.useSearch();

  const oggi = giornoKey(new Date());
  const mese = ricerca.mese ?? ricerca.giorno?.slice(0, 7) ?? oggi.slice(0, 7);
  const selezionato =
    ricerca.giorno && ricerca.giorno.startsWith(mese) ? ricerca.giorno : undefined;

  const perGiorno = eventiPerGiorno(eventi);
  const celle = grigliaMese(mese);
  const delGiorno = selezionato ? (perGiorno.get(selezionato) ?? []) : [];
  const delMese = eventi
    .filter((e) => giornoKey(e.inizio).startsWith(mese))
    .sort((a, b) => a.inizio.localeCompare(b.inizio));
  const elenco = selezionato ? delGiorno : delMese;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">Calendario</h1>
      <p className="mt-2 text-muted-foreground">Tocca un giorno per vedere cosa c'è in programma.</p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <section aria-label="Mese" className="rounded-2xl border bg-card p-4 shadow-soft sm:p-5">
          <div className="flex items-center justify-between">
            <Link
              to="/calendario"
              search={{ mese: spostaMese(mese, -1) }}
              resetScroll={false}
              aria-label="Mese precedente"
              className="rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </Link>
            <h2 className="text-xl font-semibold text-foreground first-letter:uppercase">
              {titoloMese(mese)}
            </h2>
            <Link
              to="/calendario"
              search={{ mese: spostaMese(mese, 1) }}
              resetScroll={false}
              aria-label="Mese successivo"
              className="rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1 text-center">
            {GIORNI.map((g) => (
              <div key={g} className="py-1 text-xs font-semibold text-muted-foreground">
                {g}
              </div>
            ))}
            {celle.map((giorno, i) => {
              if (!giorno) return <div key={`vuoto-${i}`} />;
              const quanti = perGiorno.get(giorno)?.length ?? 0;
              const attivo = giorno === selezionato;
              return (
                <Link
                  key={giorno}
                  to="/calendario"
                  search={{ mese, giorno }}
                  resetScroll={false}
                  aria-current={attivo ? "date" : undefined}
                  aria-label={`${formatDataLunga(`${giorno}T12:00:00Z`)}${quanti ? `, ${quanti} eventi` : ""}`}
                  className={cn(
                    "relative flex aspect-square items-center justify-center rounded-xl text-sm font-medium text-foreground transition-colors hover:bg-secondary",
                    giorno === oggi && !attivo && "ring-1 ring-ring ring-inset",
                    attivo && "bg-primary text-primary-foreground hover:bg-primary",
                  )}
                >
                  {Number(giorno.slice(8))}
                  {quanti > 0 ? (
                    <span
                      className={cn(
                        "absolute bottom-1.5 size-1.5 rounded-full bg-larch",
                        attivo && "bg-primary-foreground",
                      )}
                    />
                  ) : null}
                </Link>
              );
            })}
          </div>
          <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-larch" /> Giorni con eventi
          </p>
        </section>

        <section aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-semibold text-foreground first-letter:uppercase">
              {selezionato ? formatDataLunga(`${selezionato}T12:00:00Z`) : titoloMese(mese)}
            </h2>
            {selezionato ? (
              <Link
                to="/calendario"
                search={{ mese }}
                resetScroll={false}
                className="text-sm font-medium text-muted-foreground underline hover:text-foreground"
              >
                Mostra tutto il mese
              </Link>
            ) : null}
          </div>
          <div className="mt-4">
            {isPending ? (
              <p className="text-sm text-muted-foreground">Caricamento eventi…</p>
            ) : elenco.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2">
                {elenco.map((e) => (
                  <EventCard key={e.id} evento={e} />
                ))}
              </div>
            ) : (
              <NessunEvento
                titolo={selezionato ? "Nessun evento in questo giorno" : "Nessun evento in questo mese"}
                testo="Prova con un altro giorno o sfoglia i mesi."
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
