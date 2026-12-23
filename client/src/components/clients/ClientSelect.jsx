import { User } from "lucide-react";
import { useMemo } from "react";

import { fetchClients } from "@/services/clients/clientsService";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePickerOptions } from "@/hooks/shared/usePickerOptions";
import { mergeOptionsByValue } from "@/utils/shared/mergeOptionsByValue";
import { ComboBox } from "@/components/shared/ComboBox";

// Picks an active client. seedClient: the saved client, shown before the list has loaded and when they are inactive
export function ClientSelect({
  value,
  onChange,
  disabled = false,
  placeholder = "Search clients...",
  seedClient = null,
}) {
  const { items: clients, isLoading, onOpenChange } = usePickerOptions(QUERY_KEYS.CLIENTS, fetchClients);

  const options = useMemo(() => {
    const seedOptions =
      seedClient && seedClient.id === value
        ? [
            {
              value: seedClient.id,
              label: seedClient.client_name,
              icon: <User className="size-3.5 opacity-70" />,
            },
          ]
        : [];

    const fetchedOptions = clients
      .filter((client) => client.is_active)
      .map((client) => ({
        value: client.id,
        label: client.client_name,
        icon: <User className="size-3.5 opacity-70" />,
      }));

    return mergeOptionsByValue(seedOptions, fetchedOptions);
  }, [clients, seedClient, value]);

  return (
    <ComboBox
      value={value}
      onChange={onChange}
      options={options}
      isLoading={isLoading}
      disabled={disabled}
      placeholder={placeholder}
      listTitle="Select client"
      emptyMessage="No clients left to assign."
      noMatchMessage="No matching clients found."
      mode="value"
      onOpenChange={onOpenChange}
    />
  );
}
