import { ClientCombobox } from "@/features/clients-management/components/ClientCombobox";

export function ProjectClientField({
  value,
  onChange,
  disabled,
  preload,
  seedClient,
  placeholder,
}) {
  return (
    <label className="block text-xs font-semibold text-muted-foreground">
      Client
      <div className="mt-2">
        <ClientCombobox
          value={value}
          onChange={onChange}
          disabled={disabled}
          placeholder={placeholder}
          preload={preload}
          seedClient={seedClient}
        />
      </div>
    </label>
  );
}
