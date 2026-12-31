import { ClientSelect } from "@/components/clients/ClientSelect";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";

// The client an account belongs to. clientName: the saved name, shown before the list of clients has loaded
export function AccountClientField({ clientId, clientName, disabled, onChange }) {
  return (
    <label className={`${FIELD_LABEL_CLASS} space-y-2`}>
      <span>Client *</span>
      <ClientSelect
        value={clientId}
        onChange={onChange}
        disabled={disabled}
        placeholder="Select client"
        seedClient={clientId && clientName ? { id: clientId, client_name: clientName } : null}
      />
    </label>
  );
}
