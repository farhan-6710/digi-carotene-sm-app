import type { ClientsRenewalFilterProps } from "@/features/clients-management/types/components";
import { Switch } from "@/shared/ui/switch";

export function ClientsRenewalFilter({ checked, onCheckedChange, disabled }: ClientsRenewalFilterProps) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm text-foreground">
      <Switch checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} />
      Renewal in next 30 days
    </label>
  );
}
