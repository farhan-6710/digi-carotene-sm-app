import {
  AUDIT_ACTION_OPTIONS,
  AUDIT_ENTITY_OPTIONS,
} from "@/features/settings/constants/auditLog";
import type { AuditLogFiltersBarProps } from "@/features/settings/types/components";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { Button } from "@/shared/ui/button";
import { ComboBox } from "@/shared/components/ComboBox";

export function AuditLogFiltersBar({ filters, memberOptions, onChange }: AuditLogFiltersBarProps) {
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(5,minmax(0,1fr))_auto] lg:items-end">
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-muted-foreground">User</span>
        <ComboBox
          value={filters.actorId ?? ""}
          onChange={(value) => onChange({ actorId: value || null })}
          options={memberOptions}
          mode="value"
          placeholder="All users"
          listTitle="Filter by user"
        />
      </div>
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-muted-foreground">Entity</span>
        <ComboBox
          value={filters.entityType ?? ""}
          onChange={(value) => onChange({ entityType: value || null })}
          options={AUDIT_ENTITY_OPTIONS}
          mode="value"
          placeholder="All entities"
          listTitle="Filter by entity"
        />
      </div>
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-muted-foreground">Action</span>
        <ComboBox
          value={filters.field ?? ""}
          onChange={(value) => onChange({ field: value || null })}
          options={AUDIT_ACTION_OPTIONS}
          mode="value"
          placeholder="All actions"
          listTitle="Filter by action"
        />
      </div>
      <label className="block text-xs font-semibold text-muted-foreground">
        From (IST)
        <input
          type="date"
          value={filters.from ?? ""}
          max={filters.to ?? undefined}
          onChange={(event) => onChange({ from: event.target.value || null })}
          className={formFieldClassName}
        />
      </label>
      <label className="block text-xs font-semibold text-muted-foreground">
        To (IST)
        <input
          type="date"
          value={filters.to ?? ""}
          min={filters.from ?? undefined}
          onChange={(event) => onChange({ to: event.target.value || null })}
          className={formFieldClassName}
        />
      </label>
      <Button
        type="button"
        variant="outline"
        disabled={!hasFilters}
        onClick={() => onChange({ actorId: null, entityType: null, field: null, from: null, to: null })}
      >
        Clear
      </Button>
    </div>
  );
}
