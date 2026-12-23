import { Link } from "react-router";

import { FadeIn } from "@/components/shared/FadeIn";
import { buildClientDetailPath } from "@/constants/routes/clientsRoutes";
import { useAuth } from "@/hooks/auth/useAuth";
import { isSalesRole } from "@/utils/shared/salesRoleAccess";

// Says which client a lead became. The sales roles can't open clients, so they get no link
export function ConvertedLeadNotice({ lead }) {
  const { teamRole } = useAuth();
  const client = lead.converted_client;

  return (
    <FadeIn as="p" className="rounded-xl border bg-secondary px-4 py-3 text-secondary-foreground">
      This lead is a client now
      {client ? ": " : ""}
      {client && !isSalesRole(teamRole) ? (
        <Link to={buildClientDetailPath(client.id)} className="font-semibold underline">
          {client.client_name}
        </Link>
      ) : (
        <strong>{client?.client_name}</strong>
      )}
      . Only notes can be added here.
    </FadeIn>
  );
}
