import { ClientCombobox } from "@/features/clients-management/components/ClientCombobox";
import type { ProjectClientFieldProps } from "@/features/sm-projects/types/projectFormFields";

export function ProjectClientField({
  value,
  onChange,
  disabled,
  preload,
  seedClient,
  placeholder,
}: ProjectClientFieldProps) {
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
