import { createBrowserRouter } from "react-router";

import { clientRoutes } from "@/app/routes/clientRoutes";
import { publicRoutes } from "@/app/routes/publicRoutes";
import { teamRoutes } from "@/app/routes/teamRoutes";
import { NotFoundPage } from "@/shared/pages/NotFoundPage";

export const router = createBrowserRouter([
  ...publicRoutes,
  teamRoutes,
  clientRoutes,
  { path: "*", element: <NotFoundPage /> },
]);
