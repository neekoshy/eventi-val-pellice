export type Evento = {
  id: string;
  titolo: string;
  descrizione: string | null;
  inizio: string;
  fine: string | null;
  comune: string | null;
  categoria: string | null;
  luogo: string | null;
  immagine: string | null;
  inEvidenza: boolean;
};

export type FiltriEventi = { q?: string; comune?: string; categoria?: string };

const TZ = "Europe/Rome";
const fmtKey = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const fmtLunga = new Intl.DateTimeFormat("it-IT", {
  timeZone: TZ,
  weekday: "long",
  day: "numeric",
  month: "long",
});
const fmtOra = new Intl.DateTimeFormat("it-IT", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
const fmtParti = new Intl.DateTimeFormat("it-IT", { timeZone: TZ, day: "numeric", month: "short" });
const fmtMese = new Intl.DateTimeFormat("it-IT", { timeZone: "UTC", month: "long", year: "numeric" });

export function giornoKey(d: string | Date): string {
  return fmtKey.format(typeof d === "string" ? new Date(d) : d);
}

export function formatDataLunga(iso: string): string {
  return fmtLunga.format(new Date(iso));
}

export function formatOra(iso: string): string {
  return fmtOra.format(new Date(iso));
}

export function partiData(iso: string): { giorno: string; mese: string } {
  const parti = fmtParti.formatToParts(new Date(iso));
  return {
    giorno: parti.find((p) => p.type === "day")?.value ?? "",
    mese: (parti.find((p) => p.type === "month")?.value ?? "").replace(".", ""),
  };
}

function normalizza(s: string): string {
  return s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function filtraEventi(eventi: Evento[], filtri: FiltriEventi): Evento[] {
  const q = filtri.q ? normalizza(filtri.q) : "";
  return eventi.filter((e) => {
    if (filtri.comune && e.comune !== filtri.comune) return false;
    if (filtri.categoria && e.categoria !== filtri.categoria) return false;
    if (!q) return true;
    const testo = normalizza(
      [e.titolo, e.descrizione, e.luogo, e.comune, e.categoria].filter(Boolean).join(" "),
    );
    return testo.includes(q);
  });
}

export function eventiFuturi(eventi: Evento[], oggi: string): Evento[] {
  return eventi
    .filter((e) => giornoKey(e.fine ?? e.inizio) >= oggi)
    .sort((a, b) => a.inizio.localeCompare(b.inizio));
}

export function valoriDistinti(eventi: Evento[], campo: "comune" | "categoria"): string[] {
  const valori = new Set<string>();
  for (const e of eventi) {
    const v = e[campo];
    if (v) valori.add(v);
  }
  return [...valori].sort((a, b) => a.localeCompare(b, "it"));
}

export function eventiPerGiorno(eventi: Evento[]): Map<string, Evento[]> {
  const mappa = new Map<string, Evento[]>();
  for (const e of eventi) {
    const k = giornoKey(e.inizio);
    const lista = mappa.get(k);
    if (lista) lista.push(e);
    else mappa.set(k, [e]);
  }
  return mappa;
}

function parseMese(mese: string): { anno: number; m: number } {
  const [a, m] = mese.split("-");
  return { anno: Number(a), m: Number(m) };
}

export function spostaMese(mese: string, delta: number): string {
  const { anno, m } = parseMese(mese);
  const d = new Date(Date.UTC(anno, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function titoloMese(mese: string): string {
  const { anno, m } = parseMese(mese);
  return fmtMese.format(new Date(Date.UTC(anno, m - 1, 1)));
}

export function grigliaMese(mese: string): (string | null)[] {
  const { anno, m } = parseMese(mese);
  const vuoti = (new Date(Date.UTC(anno, m - 1, 1)).getUTCDay() + 6) % 7;
  const giorni = new Date(Date.UTC(anno, m, 0)).getUTCDate();
  const celle: (string | null)[] = Array.from({ length: vuoti }, () => null);
  for (let g = 1; g <= giorni; g++) celle.push(`${mese}-${String(g).padStart(2, "0")}`);
  return celle;
}
