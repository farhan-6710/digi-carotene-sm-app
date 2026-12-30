import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LEAD_DATE_PRESET_LABELS } from "@/constants/leads/leadList";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { formatLeadDateFilter } from "@/utils/leads/leadDateFilter";

// The filters that only a link or a view sets, such as a number of the sales report. A click takes one away
export function LeadLinkFilters({ filters, onChange }) {
  const { stageLabel } = useCrmSettings();
  const becameText = `Became ${filters.became.map(stageLabel).join(" or ")}`;

  const chips = [
    filters.moved !== "all" && {
      text: `Stage changed: ${LEAD_DATE_PRESET_LABELS[filters.moved]}`,
      without: { moved: "all" },
    },
    filters.reached !== "" && { text: `Ever reached: ${stageLabel(filters.reached)}`, without: { reached: "" } },
    filters.became.length > 0 && {
      text: filters.becameIn === "all" ? becameText : `${becameText}: ${formatLeadDateFilter(filters.becameIn)}`,
      without: { became: [], becameIn: "all" },
    },
  ].filter(Boolean);

  return chips.map(({ text, without }) => (
    <Button
      key={text}
      type="button"
      variant="outline"
      size="sm"
      className="h-auto min-h-8 border-primary py-1 whitespace-normal"
      onClick={() => onChange(without)}
    >
      {text}
      <X aria-hidden="true" />
    </Button>
  ));
}
