import { ClientCombobox } from "@/components/clients/ClientCombobox";

// The client of a project. savedClient: shows the name before the list has loaded, and when that client is inactive
export function ProjectClientField({ value, onFieldChange, savedClient, placeholder, disabled }) {
  return (
    <label className="block text-xs font-semibold text-muted-foreground">
      Client
      <div className="mt-2">
        <ClientCombobox
          value={value}
          onChange={(clientId) => onFieldChange("clientId", clientId)}
          disabled={disabled}
          placeholder={placeholder}
          preload
          seedClient={savedClient}
        />
      </div>
    </label>
  );
}
