import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";

import { buildClientProjectDetailPath, CLIENT_PROJECTS_PATH } from "@/constants/routes/clientPortalRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchProjectsByClientId } from "@/services/projects/projectsService";
import { getShootText } from "@/utils/production-plans/shootDay";

// The text at the top of a plan: the day of the shoot, what to do, and where to write what should change. Only a social media project has a
// chat, so without one the second part is missing
export function ClientPlanHelp({ plan }) {
  const { clientId } = useAuth();

  // Fetch the social media projects of the client. A plan does not say to which of them it belongs
  const projects = useQuery({
    queryKey: QUERY_KEYS.CLIENT_SM_PROJECTS(clientId),
    queryFn: () => fetchProjectsByClientId(clientId),
    enabled: Boolean(clientId),
  });
  const chats = projects.data ?? [];
  const isOne = chats.length === 1;

  return (
    <>
      {getShootText(plan)}. Open each content and read it. Approve it, or ask for a change.
      {chats.length > 0 ? (
        <>
          {" Then write what to change in "}
          <Link
            to={isOne ? `${buildClientProjectDetailPath(chats[0].id)}?tab=chat` : CLIENT_PROJECTS_PATH}
            className="text-primary hover:underline"
          >
            {isOne ? "the chat of your project" : "the chat of the project"}
          </Link>
          .
        </>
      ) : null}
    </>
  );
}
