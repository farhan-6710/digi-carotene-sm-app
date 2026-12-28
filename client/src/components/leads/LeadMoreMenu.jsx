import { Combine, History, Trash2 } from "lucide-react";

import { MoreMenu } from "@/components/shared/MoreMenu";
import { usePermission } from "@/hooks/shared/usePermission";

// The last actions on the page of a lead: merge, history and delete. onOpen gets the name of the part to open. A converted lead can't be merged
export function LeadMoreMenu({ lead, onOpen }) {
  const { can } = usePermission();

  return (
    <MoreMenu
      actions={[
        !lead.converted_client_id && can("leads.assign")
          ? { label: "Merge with another lead", Icon: Combine, onSelect: () => onOpen("merge") }
          : null,
        { label: "History", Icon: History, onSelect: () => onOpen("history") },
        can("leads.delete", lead)
          ? { label: "Delete lead", Icon: Trash2, onSelect: () => onOpen("delete"), isDelete: true }
          : null,
      ]}
    />
  );
}
