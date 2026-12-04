import { Link } from "react-router";

import {
  CLIENT_LIFECYCLE_BADGE_CLASS,
  CLIENT_LIFECYCLE_LABELS,
} from "@/features/clients-management/constants/clientAccount";
import type { ClientProfileCardProps } from "@/features/clients-management/types/components";
import { formatClientDate } from "@/features/clients-management/utils/clientAccountUtils";
import { buildLeadDetailPath } from "@/features/crm/constants/routes";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import { formatRupees } from "@/features/settings/utils/auditLogUtils";
import { cn } from "@/shared/lib/utils";

/** Account fields + source lead link (E3-S2, E3-S3). */
export function ClientAccountCard({ client }: ClientProfileCardProps) {
  const { picklistLabel } = useCrmConfig();
  const services = client.services.map((key) => picklistLabel("service", key)).join(", ");

  const sourceLead = client.source_lead ? (
    <Link to={buildLeadDetailPath(client.source_lead.id)} className="text-primary hover:underline">
      Converted from lead {client.source_lead.name}
    </Link>
  ) : client.source_lead_id ? (
    <span className="text-muted-foreground">Converted from a lead (CRM access needed)</span>
  ) : (
    "—"
  );

  const details = [
    { label: "Account owner", value: client.account_owner?.member_name ?? "—" },
    {
      label: "Lifecycle",
      value: (
        <span
          className={cn(
            "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
            CLIENT_LIFECYCLE_BADGE_CLASS[client.lifecycle],
          )}
        >
          {CLIENT_LIFECYCLE_LABELS[client.lifecycle]}
        </span>
      ),
    },
    { label: "Services", value: services || "—" },
    { label: "Monthly retainer", value: formatRupees(client.retainer_monthly) },
    { label: "Contract start", value: formatClientDate(client.contract_start) },
    { label: "Renewal date", value: formatClientDate(client.renewal_date) },
    { label: "Source lead", value: sourceLead },
  ];

  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm">
      <div className="border-b border-border px-6 py-5">
        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Account
        </p>
      </div>
      <div className="divide-y divide-border">
        {details.map((detail) => (
          <div
            key={detail.label}
            className="flex flex-wrap items-center justify-between gap-2 px-6 py-3"
          >
            <span className="text-xs font-semibold tracking-wider text-muted-foreground">
              {detail.label.toUpperCase()}
            </span>
            <span className="text-right text-sm text-foreground">{detail.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
