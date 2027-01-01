import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { groupOptionRows } from "@/utils/shared/optionRows";

const OPTION_CLASS = "flex min-h-12.5 cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-accent md:min-h-8.5";

// The options inside MultiSelect with their check boxes, or a message while they load or when there are none
export function MultiSelectOptionList({ options, value, onChange, isLoading, emptyMessage }) {
  if (isLoading) return <RowsSkeleton rows={3} className="px-3" />;
  if (options.length === 0) return <p className="px-3 py-2 text-muted-foreground">{emptyMessage}</p>;

  const optionValues = options.map((option) => option.value);
  const selectedCount = optionValues.filter((optionValue) => value.includes(optionValue)).length;
  const isAllSelected = selectedCount === options.length;

  const toggle = (optionValue) =>
    onChange(value.includes(optionValue) ? value.filter((entry) => entry !== optionValue) : [...value, optionValue]);

  return (
    <>
      {options.length > 1 ? (
        <label className={cn(OPTION_CLASS, "m-1 shrink-0 font-semibold")}>
          <Checkbox
            checked={isAllSelected || (selectedCount > 0 ? "indeterminate" : false)}
            onCheckedChange={() => onChange(isAllSelected ? [] : optionValues)}
          />
          {isAllSelected ? "Deselect all" : "Select all"}
          <span className="ml-auto text-xs font-normal text-muted-foreground tabular-nums">{selectedCount} selected</span>
        </label>
      ) : null}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t p-1">
        {groupOptionRows(options).map((row) =>
          row.type === "group" ? (
            <p key={`group-${row.label}`} className="px-2 pt-2 pb-1 text-xs font-semibold text-muted-foreground">
              {row.label}
            </p>
          ) : (
            <label key={row.option.value} className={OPTION_CLASS}>
              <Checkbox
                checked={value.includes(row.option.value)}
                onCheckedChange={() => toggle(row.option.value)}
              />
              <span className="truncate">{row.option.label}</span>
            </label>
          ),
        )}
      </div>
    </>
  );
}
