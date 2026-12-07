import { AlertTriangle } from "lucide-react";

import { buildLeadDetailPath } from "@/features/crm/constants/routes";
import { buildClientDetailPath } from "@/features/clients-management/constants/routes";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadDuplicateWarningProps } from "@/features/crm/types/formComponents";

/** "Possible duplicate: <name> (Stage, Owner)" with a link that opens in a new tab. */
export function LeadDuplicateWarning({ duplicates }: LeadDuplicateWarningProps) {
  const { stageLabel } = useCrmConfig();
  if (duplicates.length === 0) return null;

  return (
    <div className="space-y-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
      {duplicates.map((dup) => {
        const where = dup.kind === "lead" && dup.stage ? stageLabel(dup.stage) : "Client";
        const to = dup.kind === "lead" ? buildLeadDetailPath(dup.id) : buildClientDetailPath(dup.id);
        return (
          <p key={`${dup.kind}-${dup.id}`} className="flex items-start gap-1.5">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>
              Possible duplicate:{" "}
              <a href={to} target="_blank" rel="noreferrer" className="font-semibold underline">
                {dup.name}
              </a>{" "}
              ({where}, {dup.owner_name ?? "No owner"})
            </span>
          </p>
        );
      })}
    </div>
  );
}
