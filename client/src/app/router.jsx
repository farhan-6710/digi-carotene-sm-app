import { Suspense } from "react";
import { createBrowserRouter, Outlet } from "react-router";

import { clientRoutes } from "@/app/routes/clientRoutes";
import { publicRoutes } from "@/app/routes/publicRoutes";
import { teamRoutes } from "@/app/routes/teamRoutes";
import { FullPageSpinner } from "@/components/shared/FullPageSpinner";
import { NotFoundPage } from "@/pages/NotFoundPage";

export const router = createBrowserRouter([
  {
    // A spinner until the first page is downloaded. The pages of the portals have their own in AppLayout
    element: (
      <Suspense fallback={<FullPageSpinner />}>
        <Outlet />
      </Suspense>
    ),
    children: [...publicRoutes, teamRoutes, clientRoutes, { path: "*", element: <NotFoundPage /> }],
  },
]);
