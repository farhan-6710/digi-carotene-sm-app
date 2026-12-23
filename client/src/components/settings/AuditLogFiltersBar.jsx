import {
  AUDIT_ACTION_OPTIONS,
  AUDIT_ENTITY_OPTIONS,
} from "@/constants/settings/auditLog";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { Button } from "@/components/ui/button";
import { ComboBox } from "@/components/shared/ComboBox";

// The filters above the audit log: user, entity, action and days
export function AuditLogFiltersBar({ filters, memberOptions, onChange }) {
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(5,minmax(0,1fr))_auto] lg:items-end">
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-muted-foreground">User</span>
        <ComboBox
          value={filters.actor ?? ""}
          onChange={(value) => onChange({ actor: value || null })}
          options={memberOptions}
          mode="value"
          placeholder="All users"
          listTitle="Filter by user"
        />
      </div>
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-muted-foreground">Entity</span>
        <ComboBox
          value={filters.entity ?? ""}
          onChange={(value) => onChange({ entity: value || null })}
          options={AUDIT_ENTITY_OPTIONS}
          mode="value"
          placeholder="All entities"
          listTitle="Filter by entity"
        />
      </div>
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-muted-foreground">Action</span>
        <ComboBox
          value={filters.action ?? ""}
          onChange={(value) => onChange({ action: value || null })}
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
        onClick={() => onChange({ actor: null, entity: null, action: null, from: null, to: null })}
      >
        Clear
      </Button>
    </div>
  );
}
