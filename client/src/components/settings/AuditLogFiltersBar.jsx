import { FilterSelect } from "@/components/shared/FilterSelect";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { TableFilters } from "@/components/shared/TableFilters";
import { AUDIT_ACTION_OPTIONS, AUDIT_ENTITY_OPTIONS } from "@/constants/settings/auditLog";
import { auditDaysToPeriod, periodToAuditDays } from "@/utils/settings/auditLogFilters";

const ALL = { value: "all", label: "All" };

// The filters above the audit log: the days, and behind "Filter" who, what on and which change
export function AuditLogFiltersBar({ filters, memberOptions, onChange }) {
  const selects = [
    { name: "actor", label: "Who", options: memberOptions },
    { name: "entity", label: "On", options: AUDIT_ENTITY_OPTIONS },
    { name: "action", label: "Change", options: AUDIT_ACTION_OPTIONS },
  ];

  return (
    <>
      <PeriodPicker
        label="Days"
        value={auditDaysToPeriod(filters)}
        onChange={(period) => onChange(periodToAuditDays(period))}
      />
      <TableFilters activeCount={selects.filter(({ name }) => filters[name]).length}>
        {selects.map(({ name, label, options }) => (
          <FilterSelect
            key={name}
            label={label}
            value={filters[name] ?? ALL.value}
            options={[ALL, ...options]}
            onChange={(value) => onChange({ [name]: value === ALL.value ? null : value })}
            isActive={Boolean(filters[name])}
          />
        ))}
      </TableFilters>
    </>
  );
}
