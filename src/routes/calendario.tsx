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
