import { useCallback, useState } from "react";
import { Link } from "react-router";

import { buildClientDetailPath } from "@/features/clients-management/constants/routes";
import { LeadConvertDialog } from "@/features/crm/components/LeadConvertDialog";
import { buildLeadDetailPath } from "@/features/crm/constants/routes";
import { formatInr, formatIstDate } from "@/features/crm/utils/leadListFormatUtils";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { fetchWonLeads } from "@/services/crm/leadListService";
import { ListingSearchInput } from "@/shared/components/ListingSearchInput";
import { PageShell } from "@/shared/components/PageShell";
import { useFetch } from "@/shared/hooks/useFetch";
import { Button } from "@/shared/ui/button";
import { isSalesRole } from "@/shared/utils/salesRoleAccess";
import type { Lead } from "@/features/crm/types/types";

const EMPTY: Lead[] = [];

/** Won deals. Replaces the old Contact page (E1-S3). */
export function WonLeadsPage() {
  const { teamRole } = useAuth();
  const load = useCallback(() => fetchWonLeads(), []);
  const { data, isLoading, error, reload } = useFetch(load, EMPTY);
  const [query, setQuery] = useState("");
  const [convertLead, setConvertLead] = useState<Lead | null>(null);
  const needle = query.trim().toLowerCase();
  const leads = needle
    ? data.filter((lead) =>
        [lead.name, lead.company, lead.owner?.member_name].some((value) =>
          value?.toLowerCase().includes(needle),
        ),
      )
    : data;

  return (
    <PageShell
      heading="Won"
      description="Deals moved to Won. Convert a deal to create or link a client."
      error={error}
      onRetry={() => void reload()}
      actions={<ListingSearchInput value={query} onChange={setQuery} placeholder="Search won deals" />}
    >
      {isLoading ? <p className="text-sm text-muted-foreground">Loading won deals…</p> : null}
      {!isLoading && leads.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
          No won deals yet. Move a lead to Won from the board or the lead page.
        </p>
      ) : null}
      <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
        {leads.map((lead) => (
          <li key={lead.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <Link to={buildLeadDetailPath(lead.id)} className="font-medium hover:underline">
                {lead.name}
              </Link>
              <p className="text-sm text-muted-foreground">
                {[lead.company, lead.owner?.member_name, formatIstDate(lead.stage_changed_at)]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span>{formatInr(lead.expected_value_monthly)}</span>
              {lead.converted_client ? (
                isSalesRole(teamRole) ? (
                  <span className="text-muted-foreground">{lead.converted_client.client_name}</span>
                ) : (
                  <Link
                    to={buildClientDetailPath(lead.converted_client.id)}
                    className="text-primary hover:underline"
                  >
                    {lead.converted_client.client_name}
                  </Link>
                )
              ) : (
                <Button type="button" size="sm" onClick={() => setConvertLead(lead)}>
                  Convert
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {convertLead ? (
        <LeadConvertDialog
          lead={convertLead}
          open
          onOpenChange={(open) => {
            if (!open) setConvertLead(null);
          }}
          onConverted={reload}
        />
      ) : null}
    </PageShell>
  );
}
