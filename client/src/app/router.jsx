import { createBrowserRouter } from "react-router";

import { clientRoutes } from "@/app/routes/client-routes/clientRoutes";
import { publicRoutes } from "@/app/routes/public-routes/publicRoutes";
import { teamRoutes } from "@/app/routes/team-routes/teamRoutes";
import { NotFoundPage } from "@/pages/NotFoundPage";

export const router = createBrowserRouter([
  ...publicRoutes,
  teamRoutes,
  clientRoutes,
  { path: "*", element: <NotFoundPage /> },
]);
