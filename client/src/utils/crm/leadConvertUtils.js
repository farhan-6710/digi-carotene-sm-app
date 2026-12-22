import { CONVERT_NO_OWNER } from "@/constants/crm/leadConvert";

/** Prefill from the won lead. */
export function leadToConvertValues(lead) {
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

/** The form values as the server wants them. It refuses a first project without a manager. */
export function toConvertData(lead, values, existingClientId) {
  return {
    existing_client_id: existingClientId,
    client: {
      client_name: values.name,
      primary_contact_name: lead.name,
      mobile_number: lead.phone,
      email: values.email.trim() || null,
      services: lead.service_interest,
      retainer_monthly: values.retainer === "" ? null : Number(values.retainer),
      account_owner_id: values.ownerId === CONVERT_NO_OWNER ? null : values.ownerId,
    },
    project: values.makeProject ? { type: values.projectType, manager_id: values.managerId || null } : null,
    invite: values.invite,
  };
}
