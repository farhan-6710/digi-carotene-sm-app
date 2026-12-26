import { PermissionLink } from "@/components/shared/PermissionLink";
import { buildClientDetailPath } from "@/constants/routes/clientsRoutes";

// Says which client a lead became, as the last row of the top card. The name is a link for who may open clients
export function ConvertedLeadNotice({ lead }) {
  const client = lead.converted_client;

  return (
    <p className="wrap-anywhere">
      This lead is a client now
      {client ? ": " : ""}
      {client ? (
        <PermissionLink permission="clients.read" to={buildClientDetailPath(client.id)} className="font-semibold">
          {client.client_name}
        </PermissionLink>
      ) : null}
      . Only notes can be added here.
    </p>
  );
}
