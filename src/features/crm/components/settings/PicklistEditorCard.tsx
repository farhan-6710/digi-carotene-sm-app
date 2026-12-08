import { useState } from "react";

import { CRM_PICKLIST_DESCRIPTIONS, CRM_PICKLIST_TYPE_LABELS } from "@/features/crm/constants/crmSettings";
import { CrmSettingsCard } from "@/features/crm/components/settings/CrmSettingsCard";
import { PicklistItemRow } from "@/features/crm/components/settings/PicklistItemRow";
import { usePicklistEditor } from "@/features/crm/hooks/usePicklistEditor";
import type { PicklistEditorCardProps } from "@/features/crm/types/settingsComponents";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { Button } from "@/shared/ui/button";

export function PicklistEditorCard({ type, readOnly }: PicklistEditorCardProps) {
  const editor = usePicklistEditor(type);
  const [newLabel, setNewLabel] = useState("");
  const title = CRM_PICKLIST_TYPE_LABELS[type];

  const handleAdd = async () => {
    if (await editor.add(newLabel)) setNewLabel("");
  };

  return (
    <CrmSettingsCard
      title={title}
      description={CRM_PICKLIST_DESCRIPTIONS[type]}
    >
      {editor.items.length === 0 ? (
        <p className="py-2 text-sm text-muted-foreground">
          No values yet.{readOnly ? "" : " Add the first one below."}
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {editor.items.map((item, index) => (
            <PicklistItemRow
              key={`${item.id}:${item.label}`}
              item={item}
              isFirst={index === 0}
              isLast={index === editor.items.length - 1}
              disabled={editor.isSaving}
              readOnly={readOnly}
              onRename={(label) => void editor.rename(item, label)}
              onSetActive={(active) => void editor.setActive(item, active)}
              onSetCategory={(category) => void editor.setCategory(item, category)}
              onMove={(direction) => void editor.move(index, direction)}
            />
          ))}
        </ul>
      )}

      {readOnly ? null : (
        <form
          className="mt-3 flex flex-wrap items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void handleAdd();
          }}
        >
          <label className="min-w-48 flex-1 text-xs font-semibold text-muted-foreground">
            New value
            <input
              value={newLabel}
              onChange={(event) => setNewLabel(event.target.value)}
              placeholder="Label"
              disabled={editor.isSaving}
              className={formFieldClassName}
            />
          </label>
          <Button type="submit" disabled={!newLabel.trim() || editor.isSaving}>
            Add
          </Button>
        </form>
      )}
    </CrmSettingsCard>
  );
}
