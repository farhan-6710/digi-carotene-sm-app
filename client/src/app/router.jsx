import { createBrowserRouter } from "react-router";

import { OldAddressRedirect } from "@/app/routes/OldAddressRedirect";
import { clientRoutes } from "@/app/routes/clientRoutes";
import { publicRoutes } from "@/app/routes/publicRoutes";
import { teamRoutes } from "@/app/routes/teamRoutes";

export const router = createBrowserRouter([
  ...publicRoutes,
  teamRoutes,
  clientRoutes,
  { path: "*", element: <OldAddressRedirect /> },
]);
