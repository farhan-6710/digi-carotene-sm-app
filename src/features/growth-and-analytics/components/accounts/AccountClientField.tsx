import { ClientCombobox } from "@/features/clients-management/components/ClientCombobox";
import type { AccountClientFieldProps } from "@/features/growth-and-analytics/types/accountComponents";

/** Client picker for growth account dialogs; seeds the saved client so its name shows before search. */
export function AccountClientField({ clientId, clientName, placeholder, onChange }: AccountClientFieldProps) {
  return (
    <label className="block text-xs font-semibold text-muted-foreground">
      Client
      <div className="mt-2">
        <ClientCombobox
          value={clientId}
          onChange={onChange}
          placeholder={placeholder}
          seedClient={
            clientId
              ? { id: clientId, client_name: clientName }
              : null
          }
        />
      </div>
    </label>
  );
}
