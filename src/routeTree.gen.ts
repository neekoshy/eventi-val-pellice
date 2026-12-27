/* eslint-disable */
// @ts-nocheck

import { Route as rootRouteImport } from "./routes/__root";
import { Route as IndexRouteImport } from "./routes/index";
import { Route as CalendarioRouteImport } from "./routes/calendario";

const IndexRoute = IndexRouteImport.update({
  id: "/",
  path: "/",
  getParentRoute: () => rootRouteImport,
} as any);

const CalendarioRoute = CalendarioRouteImport.update({
  id: "/calendario",
  path: "/calendario",
  getParentRoute: () => rootRouteImport,
} as any);

export interface FileRoutesByFullPath {
  "/": typeof IndexRoute;
  "/calendario": typeof CalendarioRoute;
}

export interface FileRoutesByTo {
  "/": typeof IndexRoute;
  "/calendario": typeof CalendarioRoute;
}

export interface FileRoutesById {
  __root__: typeof rootRouteImport;
  "/": typeof IndexRoute;
  "/calendario": typeof CalendarioRoute;
}

export interface FileRouteTypes {
  fileRoutesByFullPath: FileRoutesByFullPath;
  fullPaths: "/" | "/calendario";
  fileRoutesByTo: FileRoutesByTo;
  to: "/" | "/calendario";
  id: "__root__" | "/" | "/calendario";
  fileRoutesById: FileRoutesById;
}

export interface RootRouteChildren {
  IndexRoute: typeof IndexRoute;
  CalendarioRoute: typeof CalendarioRoute;
}

const rootRouteChildren: RootRouteChildren = {
  IndexRoute: IndexRoute,
  CalendarioRoute: CalendarioRoute,
};

export const routeTree = rootRouteImport
  ._addFileChildren(rootRouteChildren)
  ._addFileTypes<FileRouteTypes>();
