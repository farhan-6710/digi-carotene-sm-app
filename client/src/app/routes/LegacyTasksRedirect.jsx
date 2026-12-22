import { Navigate, useLocation, useParams } from "react-router";

import { TASKS_MANAGEMENT_PATH } from "@/features/tasks-management/constants/routes";

/** Sends old `/tasks-management/...` links to the same place under `/tasks`. */
export function LegacyTasksRedirect() {
  const { "*": rest } = useParams();
  const { search } = useLocation();
  return <Navigate replace to={`${TASKS_MANAGEMENT_PATH}${rest ? `/${rest}` : ""}${search}`} />;
}
