import { CONVERT_NO_OWNER } from "@/features/crm/constants/leadConvert";
import type { ConvertLeadInput } from "@/features/crm/types/leadActionTypes";
import type { LeadConvertFormValues } from "@/features/crm/types/leadFlowTypes";
import type { Lead } from "@/features/crm/types/types";

/** Prefill from the won lead. */
export function leadToConvertValues(lead: Lead): LeadConvertFormValues {
  return {
    name: lead.company || lead.name,
    email: lead.email ?? "",
    // Only a retainer becomes the client's monthly retainer; a one-time project amount does not.
    retainer: lead.deal_type === "retainer" ? (lead.expected_value_monthly?.toString() ?? "") : "",
    ownerId: lead.owner_id ?? CONVERT_NO_OWNER,
    makeProject: false,
    projectType: "social",
    managerId: "",
    invite: false,
  };
}

/** A project is created only when asked for and a manager is picked. */
export function toConvertLeadInput(
  lead: Lead,
  values: LeadConvertFormValues,
  existingClientId: string | null,
): ConvertLeadInput {
  const name = values.name.trim();
  return {
    leadId: lead.id,
    existingClientId,
    client: {
      client_name: name,
      primary_contact_name: lead.name,
      mobile_number: lead.phone,
      email: values.email.trim() || null,
      website_name: null,
      services: lead.service_interest,
      retainer_monthly: values.retainer.trim() === "" ? null : Number(values.retainer),
      account_owner_id: values.ownerId === CONVERT_NO_OWNER ? null : values.ownerId,
    },
    project:
      values.makeProject && values.managerId
        ? { type: values.projectType, project_name: name, manager_id: values.managerId }
        : null,
  };
}
