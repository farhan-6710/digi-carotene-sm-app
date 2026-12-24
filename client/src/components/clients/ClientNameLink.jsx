import { Link } from "react-router";

import { buildClientDetailPath } from "@/constants/routes/clientsRoutes";
import { usePermissions } from "@/hooks/shared/usePermissions";

// The client of a project or plan. The name opens their page for those who may see clients, and is only text for others
export function ClientNameLink({ clientId, name }) {
  const { can } = usePermissions();
  if (!clientId || !name) return null;
  if (!can("clients.read")) return <span>{name}</span>;

  return (
    <Link to={buildClientDetailPath(clientId)} className="text-primary hover:underline">
      {name}
    </Link>
  );
}
