import { useState } from "react";
import { Clock, MapPin, Maximize2, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatDataLunga, formatOra, partiData, type Evento } from "@/lib/eventi";

import { Mountains } from "./mountains";

export function EventCard({ evento }: { evento: Evento }) {
  const [ingrandita, setIngrandita] = useState(false);
  const { giorno, mese } = partiData(evento.inizio);
  const dove = [evento.luogo, evento.comune].filter(Boolean).join(", ");

  return (
    <>
      <article className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-soft">
        <div className="relative aspect-[16/10] overflow-hidden bg-alba">
          {evento.immagine ? (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIngrandita(true);
              }}
              aria-label={`Ingrandisci locandina: ${evento.titolo}`}
              className="group relative block size-full cursor-zoom-in focus:outline-none"
            >
              <img
                src={evento.immagine}
                alt={evento.titolo}
                loading="lazy"
                className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-lg bg-black/65 px-2.5 py-1 text-xs font-medium text-white opacity-90 backdrop-blur-xs transition-opacity group-hover:opacity-100">
                <Maximize2 className="size-3.5" aria-hidden="true" />
                Locandina
              </span>
            </button>
          ) : (
            <Mountains className="absolute inset-x-0 bottom-0 h-2/3" />
          )}
          <div className="pointer-events-none absolute top-3 left-3 flex flex-col items-center rounded-xl bg-card px-3 py-1.5 leading-none shadow-soft">
            <span className="font-display text-xl font-semibold text-foreground">{giorno}</span>
            <span className="mt-0.5 text-[0.7rem] font-semibold tracking-wide text-larch-foreground uppercase">
              {mese}
            </span>
          </div>
          {evento.categoria ? (
            <Badge className="pointer-events-none absolute top-3 right-3 bg-larch text-larch-foreground hover:bg-larch">
              {evento.categoria}
            </Badge>
          ) : null}
        </div>
        <div className="flex flex-1 flex-col gap-2 p-5">
          <h3 className="text-lg leading-snug font-semibold text-foreground">{evento.titolo}</h3>
          {evento.descrizione ? (
            <p className="line-clamp-2 text-sm text-muted-foreground">{evento.descrizione}</p>
          ) : null}
          <dl className="mt-auto space-y-1.5 pt-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Clock className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <dt className="sr-only">Quando</dt>
              <dd className="min-w-0 first-letter:uppercase">
                {formatDataLunga(evento.inizio)}, ore {formatOra(evento.inizio)}
              </dd>
            </div>
            {dove ? (
              <div className="flex items-center gap-2">
                <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <dt className="sr-only">Dove</dt>
                <dd className="min-w-0 truncate">{dove}</dd>
              </div>
            ) : null}
          </dl>
        </div>
      </article>

      {ingrandita && evento.immagine ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={evento.titolo}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIngrandita(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
        >
          <button
            type="button"
            onClick={() => setIngrandita(false)}
            aria-label="Chiudi locandina"
            className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30"
          >
            <X className="size-6" />
          </button>
          <img
            src={evento.immagine}
            alt={evento.titolo}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
          />
        </div>
      ) : null}
    </>
  );
}

export function NessunEvento({ titolo, testo }: { titolo: string; testo: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-dashed bg-card text-center">
      <div className="px-6 pt-10 pb-4">
        <h3 className="text-xl font-semibold text-foreground">{titolo}</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{testo}</p>
      </div>
      <Mountains className="h-20 opacity-60" />
    </div>
  );
}
