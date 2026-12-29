import type { RigaEvento } from "@/lib/eventi-source";
import { formatDataLunga } from "@/lib/eventi";

type EventCardProps = {
  evento: RigaEvento;
};

export function EventCard({ evento }: EventCardProps) {
  const titolo = evento.titolo || evento.Titolo || "Evento senza titolo";
  const dataLabel = evento.inizio ? formatDataLunga(evento.inizio) : "";

  return (
    <article className="overflow-hidden rounded-2xl border bg-card shadow-soft transition-colors hover:border-foreground/20">
      {evento.immagine ? (
        <div className="aspect-[16/10] w-full overflow-hidden bg-muted">
          <img
            src={evento.immagine}
            alt={titolo}
            data-no-lightbox
            className="h-full w-full object-cover"
          />
        </div>
      ) : null}

      <div className="p-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {dataLabel ? <span>{dataLabel}</span> : null}
          {evento.comune ? <span>• {evento.comune}</span> : null}
          {evento.categoria ? <span>• {evento.categoria}</span> : null}
        </div>

        <h3 className="mt-1.5 text-lg font-semibold text-foreground">{titolo}</h3>

        {evento.luogo ? (
          <p className="mt-1 text-sm text-muted-foreground">{evento.luogo}</p>
        ) : null}

        {evento.descrizione ? (
          <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
            {evento.descrizione}
          </p>
        ) : null}
      </div>
    </article>
  );
}

type NessunEventoProps = {
  titolo: string;
  testo?: string;
};

export function NessunEvento({ titolo, testo }: NessunEventoProps) {
  return (
    <div className="rounded-2xl border border-dashed bg-card/60 p-8 text-center">
      <p className="text-base font-medium text-foreground">{titolo}</p>
      {testo ? <p className="mt-1 text-sm text-muted-foreground">{testo}</p> : null}
    </div>
  );
}
