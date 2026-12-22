import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ReorderButtons } from "@/components/crm/settings/ReorderButtons";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { CRM_PICKLIST_CATEGORIES } from "@/constants/crm/crmSettings";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { cn } from "@/lib/utils";
import { updatePicklistItem } from "@/services/crm/crmSettingsService";
import { showToast } from "@/utils/shared/showToast";

// One value of a picklist. The label is saved when you leave the field, the rest at once
export function PicklistItemRow({ item, isFirst, isLast, isMoving, readOnly, onMove }) {
  const queryClient = useQueryClient();
  // The label while it is being typed. Null means it was not changed
  const [draft, setDraft] = useState(null);
  const categories = CRM_PICKLIST_CATEGORIES[item.type];

  // Save the change using the picklists API: { data, message }
  const saveMutation = useMutation({
    mutationFn: ({ data }) => updatePicklistItem(item.id, data),
    onSuccess: async (_answer, { data, message }) => {
      showToast("success", message);
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CRM_SETTINGS });
      if (data.label) setDraft(null);
    },
    onError: (error) => showToast("error", error.message),
  });
  const disabled = readOnly || isMoving || saveMutation.isPending;

  const saveLabel = () => {
    const label = draft?.trim();
    // Nothing typed, or the same label: show the saved one again
    if (!label || label === item.label) return setDraft(null);
    saveMutation.mutate({ data: { label }, message: "Value renamed." });
  };

  return (
    <li className={cn("flex flex-wrap items-center gap-2 py-2", !item.active && "opacity-60")}>
      {readOnly ? null : (
        <ReorderButtons label={item.label} isFirst={isFirst} isLast={isLast} disabled={disabled} onMove={onMove} />
      )}
      <input
        aria-label={`Label for ${item.key}`}
        value={draft ?? item.label}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={saveLabel}
        onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
        disabled={disabled}
        className={cn(formFieldClassName, "mt-0 min-w-36 flex-1")}
      />
      {categories ? (
        <Select
          value={item.category ?? categories[0].value}
          onValueChange={(category) =>
            saveMutation.mutate({ data: { category }, message: `"${item.label}" updated.` })
          }
          disabled={disabled}
        >
          <SelectTrigger className="h-10 w-32 rounded-xl" aria-label={`Type of ${item.label}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categories.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : null}
      <Switch
        checked={item.active}
        onCheckedChange={(active) =>
          saveMutation.mutate({
            data: { active },
            message: `"${item.label}" ${active ? "reactivated" : "deactivated"}.`,
          })
        }
        disabled={disabled}
        aria-label={`${item.label} is in use`}
      />
    </li>
  );
}
