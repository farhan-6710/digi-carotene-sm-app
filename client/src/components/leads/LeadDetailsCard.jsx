import { DetailsCard } from "@/components/shared/DetailsCard";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { buildLeadDetails, missingLeadFields } from "@/utils/leads/leadDetails";

// What else is known about a lead. The empty fields stand together in one row, so the team knows what to ask
export function LeadDetailsCard({ lead }) {
  const { picklistLabel } = useCrmSettings();
  const missing = missingLeadFields(lead, picklistLabel);
  const details = [
    ...buildLeadDetails(lead, picklistLabel),
    ...(missing.length > 0
      ? [{ label: "Missing details", value: <span className="text-muted-foreground">{missing.join(", ")}</span> }]
      : []),
  ];

  return <DetailsCard details={details} />;
}
