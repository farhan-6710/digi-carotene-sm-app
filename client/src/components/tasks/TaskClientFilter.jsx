import { useMemo } from "react";

import { TASKS_ALL_CLIENTS } from "@/constants/tasks/taskClientFilter";
import { ComboBox } from "@/components/shared/ComboBox";

export function TaskClientFilter({
  value,
  onChange,
  clients,
  disabled = false,
}) {
  const options = useMemo(
    () => [{ value: TASKS_ALL_CLIENTS, label: "All clients" }, ...clients],
    [clients],
  );

  return (
    <div className="w-full min-w-0 sm:w-[200px]">
      <ComboBox
        value={value}
        onChange={(next) => {
          if (next) onChange(next);
        }}
        options={options}
        disabled={disabled}
        placeholder="Filter by client"
        listTitle="Filter by client"
        emptyMessage="No clients in this list."
        noMatchMessage="No matching clients found."
        mode="value"
      />
    </div>
  );
}
