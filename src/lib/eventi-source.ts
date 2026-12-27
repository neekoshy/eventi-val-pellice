import { queryOptions } from "@tanstack/react-query";

export const eventiPubbliciQuery = () =>
  queryOptions({
    queryKey: ["eventi-pubblici"],
    queryFn: async () => {
      return [];
    },
  });
