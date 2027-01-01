import { FilterSelect } from "@/components/shared/FilterSelect";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { TableFilters } from "@/components/shared/TableFilters";
import { AUDIT_ACTION_OPTIONS, AUDIT_ENTITY_OPTIONS } from "@/constants/settings/auditLog";
import { auditDaysToPeriod, periodToAuditDays } from "@/utils/settings/auditLogFilters";

const ALL = { value: "all", label: "All" };

// The filters above the audit log: the days, and behind "Filter" who, what on and which change
export function AuditLogFiltersBar({ filters, memberOptions, onChange }) {
  const selects = [
    { name: "actor", label: "User", options: memberOptions },
    { name: "entity", label: "Record", options: AUDIT_ENTITY_OPTIONS },
    { name: "action", label: "Change", options: AUDIT_ACTION_OPTIONS },
  ];

  return (
    // On a phone the bar is too wide for the row of the title, so it never moves when a choice changes its width
    <div className="flex items-center gap-2 max-sm:min-w-64">
      {/* On a small phone the text is smaller, so two long dates fit beside the Filter button */}
      <div className="max-[374px]:*:px-2 max-[374px]:*:text-xs">
        <PeriodPicker
          label="Date"
          value={auditDaysToPeriod(filters)}
          onChange={(period) => onChange(periodToAuditDays(period))}
        />
      </div>
      <TableFilters
        activeCount={selects.filter(({ name }) => filters[name]).length}
        onClear={() => onChange({ actor: null, entity: null, action: null })}
      >
        {selects.map(({ name, label, options }) => (
          <FilterSelect
            key={name}
            label={label}
            value={filters[name] ?? ALL.value}
            options={[ALL, ...options]}
            onChange={(value) => onChange({ [name]: value === ALL.value ? null : value })}
            defaultValue={ALL.value}
          />
        ))}
      </TableFilters>
    </div>
  );
}
