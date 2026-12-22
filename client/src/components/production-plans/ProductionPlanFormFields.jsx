import { useQuery } from "@tanstack/react-query";

import { PlanSelectField } from "@/components/production-plans/PlanSelectField";
import { ProductionPlanDeliverableFields } from "@/components/production-plans/ProductionPlanDeliverableFields";
import { DatePicker } from "@/components/shared/DatePicker";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";

// The fields of a production plan
export function ProductionPlanFormFields({ form, onFieldChange, disabled }) {
  // Fetch the clients and team members to pick from
  const clients = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients });
  const members = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: fetchTeamMembers });
  const memberSelect = {
    options: (members.data ?? []).map((member) => ({ value: member.id, label: member.member_name })),
    isLoading: members.isPending,
    listTitle: "Team members",
    emptyMessage: "No team members found.",
    disabled,
  };

  return (
    <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
      <div className="grid gap-4 sm:grid-cols-2">
        <PlanSelectField
          className="sm:col-span-2"
          label="Select a client *"
          value={form.clientId}
          onChange={(value) => onFieldChange("clientId", value)}
          options={(clients.data ?? []).map((client) => ({ value: client.id, label: client.client_name }))}
          isLoading={clients.isPending}
          placeholder="Search and select client..."
          listTitle="Clients"
          emptyMessage="No clients found."
          disabled={disabled}
        />

        <label className="block text-xs font-semibold text-muted-foreground sm:col-span-2">
          Plan Name *
          <input
            value={form.planName}
            onChange={(event) => onFieldChange("planName", event.target.value)}
            placeholder="e.g. August Reel Campaign"
            className={formFieldClassName}
            required
            disabled={disabled}
          />
        </label>

        <label className="block text-xs font-semibold text-muted-foreground sm:col-span-2">
          Plan Description
          <textarea
            value={form.planDescription}
            onChange={(event) => onFieldChange("planDescription", event.target.value)}
            placeholder="Describe the objective or shoot outline..."
            className={formFieldClassName}
            rows={2}
            disabled={disabled}
          />
        </label>

        <PlanSelectField
          {...memberSelect}
          label="Manager *"
          value={form.managerId}
          onChange={(value) => onFieldChange("managerId", value)}
          placeholder="Select manager..."
        />
        <PlanSelectField
          {...memberSelect}
          label="Shoot Incharge *"
          value={form.shootInchargeId}
          onChange={(value) => onFieldChange("shootInchargeId", value)}
          placeholder="Select shoot incharge..."
        />

        <div className="sm:col-span-2">
          <DatePicker
            label="Shoot Date *"
            value={form.shootDate}
            onChange={(date) => onFieldChange("shootDate", date)}
            disabled={disabled}
          />
        </div>

        <ProductionPlanDeliverableFields form={form} onFieldChange={onFieldChange} disabled={disabled} />
      </div>
    </div>
  );
}
