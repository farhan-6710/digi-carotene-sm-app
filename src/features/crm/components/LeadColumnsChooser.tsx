import { LeadFilterMenu } from "@/features/crm/components/LeadFilterMenu";
import {
  LEAD_COLUMN_CHOOSER_OPTIONS,
  LEAD_COLUMN_IDS,
} from "@/features/crm/constants/leadColumns";
import type { LeadColumnsChooserProps } from "@/features/crm/types/listComponents";

/** Column picker for the list (Name is always shown). Desktop only — mobile uses cards. */
export function LeadColumnsChooser({ columns, onChange }: LeadColumnsChooserProps) {
  return (
    <div className="hidden md:block">
      <LeadFilterMenu
        label="Columns"
        options={LEAD_COLUMN_CHOOSER_OPTIONS}
        value={columns.filter((id) => id !== "name")}
        onChange={(next) =>
          onChange(LEAD_COLUMN_IDS.filter((id) => id === "name" || next.includes(id)))
        }
      />
    </div>
  );
}
