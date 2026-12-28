import { queryOptions } from "@tanstack/react-query";

import { leggiEventiApprovati } from "./eventi.server";

export const eventiPubbliciQuery = () =>
  queryOptions({
    queryKey: ["eventi-pubblici"],
    queryFn: async () => {
      return await leggiEventiApprovati();
    },
    staleTime: 60_000,
  });
