import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ReorderButtons } from "@/components/crm/settings/ReorderButtons";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { CRM_PICKLIST_CATEGORIES } from "@/constants/crm/crmSettings";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { updatePicklistItem } from "@/services/crm/crmSettingsService";
import { showToast } from "@/utils/shared/showToast";

// One value of a picklist. The label is saved when you leave the field, the rest at once.
// readOnly: only the text. onMove: null when it can't move. On a phone the label has a line of its own, the rest is below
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
  const disabled = isMoving || saveMutation.isPending;

  const saveLabel = () => {
    const label = draft?.trim();
    // Nothing typed, or the same label: show the saved one again
    if (!label || label === item.label) return setDraft(null);
    saveMutation.mutate({ data: { label }, message: "Value renamed." });
  };

  if (readOnly) {
    const category = categories?.find((option) => option.value === (item.category ?? categories[0].value));
    return (
      <li className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
        <span className="min-w-40 flex-1 font-medium [overflow-wrap:anywhere]">{item.label}</span>
        {category ? <span className="w-24 text-muted-foreground">{category.label}</span> : null}
        <StatusLabel label={item.active ? "In use" : "Off"} isOn={item.active} className="w-20" />
      </li>
    );
  }

  return (
    <li className="flex flex-wrap items-center gap-x-2 gap-y-2 py-2.5 sm:gap-x-3">
      {onMove ? (
        <ReorderButtons label={item.label} isFirst={isFirst} isLast={isLast} disabled={disabled} onMove={onMove} />
      ) : null}
      <Input
        aria-label={`Name of ${item.label}`}
        value={draft ?? item.label}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={saveLabel}
        onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
        disabled={disabled}
        size="sm"
        className="max-sm:-order-1 sm:w-auto sm:min-w-36 sm:flex-1"
      />
      {categories ? (
        <Select
          value={item.category ?? categories[0].value}
          onValueChange={(category) =>
            saveMutation.mutate({ data: { category }, message: `"${item.label}" updated.` })
          }
          disabled={disabled}
        >
          <SelectTrigger size="sm" className="w-32 max-sm:min-w-0 max-sm:flex-1" aria-label={`Type of ${item.label}`}>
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
      <label className="ml-auto flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
        {item.active ? "In use" : "Off"}
        <Switch
          checked={item.active}
          onCheckedChange={(active) =>
            saveMutation.mutate({
              data: { active },
              message: active ? `"${item.label}" can be picked again.` : `"${item.label}" is off. Leads that have it keep it.`,
            })
          }
          disabled={disabled}
          aria-label={`${item.label} is in use`}
        />
      </label>
    </li>
  );
}
