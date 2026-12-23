import { ClientSelect } from "@/components/clients/ClientSelect";

// The client an account belongs to. clientName: the saved name, shown before the list of clients has loaded
export function AccountClientField({ clientId, clientName, disabled, onChange }) {
  return (
    <label className="block space-y-2 text-xs font-semibold text-muted-foreground">
      <span>Client *</span>
      <ClientSelect
        value={clientId}
        onChange={onChange}
        disabled={disabled}
        placeholder="Whose account is it?"
        seedClient={clientId && clientName ? { id: clientId, client_name: clientName } : null}
      />
    </label>
  );
}
