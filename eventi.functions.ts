import { createServerFn } from "@tanstack/react-start";

import { leggiEventiApprovati } from "./eventi.server";

export const getEventiApprovati = createServerFn({ method: "GET" }).handler(async () =>
  leggiEventiApprovati(),
);
