import { ComboBox } from "@/components/shared/ComboBox";
import { PRODUCTION_PLANNER_ALL_CLIENTS } from "@/constants/routes/productionPlansRoutes";

// Shows the production plans of one client, or of all
export function ProductionPlanClientFilter({ value, onChange, clients, disabled }) {
  const clientOptions = clients
    .map((client) => ({ value: client.id, label: client.client_name }))
    .sort((a, b) => a.label.localeCompare(b.label));

  return (
    <div className="w-full sm:w-[220px]">
      <ComboBox
        value={value}
        onChange={(next) => next && onChange(next)}
        options={[{ value: PRODUCTION_PLANNER_ALL_CLIENTS, label: "All clients" }, ...clientOptions]}
        disabled={disabled}
        placeholder="Filter by client"
        listTitle="Filter by client"
        emptyMessage="No clients available."
        noMatchMessage="No matching clients found."
        mode="value"
      />
    </div>
  );
}
