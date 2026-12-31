import { AlertTriangle } from "lucide-react";

import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { buildClientDetailPath } from "@/constants/routes/clientsRoutes";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { usePermission } from "@/hooks/shared/usePermission";
import { getSiteOrigin } from "@/utils/shared/platform";

// "Possible duplicate: <name> (Stage, Owner)" with a link that opens in a new tab. A client is only a name for who
// may not open clients
export function LeadDuplicateWarning({ duplicates }) {
  const { can } = usePermission();
  const { stageLabel } = useCrmSettings();
  if (duplicates.length === 0) return null;

  return (
    <div className="space-y-1 rounded-lg border border-attention-line bg-attention-soft px-3 py-2 text-xs text-attention-text">
      {duplicates.map((dup) => {
        const where = dup.kind === "lead" && dup.stage ? stageLabel(dup.stage) : "Client";
        const to = dup.kind === "lead" ? buildLeadDetailPath(dup.id) : buildClientDetailPath(dup.id);
        return (
          <p key={`${dup.kind}-${dup.id}`} className="flex items-start gap-1.5">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>
              Possible duplicate:{" "}
              {dup.kind === "lead" || can("clients.read") ? (
                <a href={`${getSiteOrigin()}${to}`} target="_blank" rel="noreferrer" className="font-semibold underline">
                  {dup.name}
                </a>
              ) : (
                <strong>{dup.name}</strong>
              )}{" "}
              ({where}, {dup.owner_name ?? "No owner"})
            </span>
          </p>
        );
      })}
    </div>
  );
}
