export type { RigaEvento } from "./eventi-source";
export { eventiPubbliciQuery, leggiEventiApprovati } from "./eventi-source";

export function giornoKey(input: string | Date): string {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function spostaMese(mese: string, delta: number): string {
  const [anno, m] = mese.split("-").map(Number);
  const d = new Date(anno, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function titoloMese(mese: string, locale = "it-IT"): string {
  const [anno, m] = mese.split("-").map(Number);
  return new Date(anno, m - 1, 1).toLocaleDateString(locale, {
    month: "long",
    year: "numeric",
  });
}

export function formatDataLunga(input: string | Date, locale = "it-IT"): string {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function grigliaMese(mese: string): (string | null)[] {
  const [anno, m] = mese.split("-").map(Number);
  const primo = new Date(anno, m - 1, 1);
  const giorniNelMese = new Date(anno, m, 0).getDate();
  const offsetLunedi = (primo.getDay() + 6) % 7;

  const celle: (string | null)[] = Array(offsetLunedi).fill(null);
  for (let g = 1; g <= giorniNelMese; g++) {
    celle.push(`${mese}-${String(g).padStart(2, "0")}`);
  }
  return celle;
}

export function eventiPerGiorno<T extends { inizio: string }>(
  eventi: T[],
): Map<string, T[]> {
  const mappa = new Map<string, T[]>();
  for (const ev of eventi) {
    const key = giornoKey(ev.inizio);
    if (!key) continue;
    const lista = mappa.get(key) ?? [];
    lista.push(ev);
    mappa.set(key, lista);
  }
  return mappa;
}
