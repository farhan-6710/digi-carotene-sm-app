import type { ReactNode } from "react";

import type { ClientFieldChange, ClientFormValues } from "@/features/clients-management/types/clientForm";

import type { Client } from "@/features/clients-management/types/types";
import type { ActiveStatusFilterId } from "@/shared/constants/activeStatusFilter";
import type { DirectoryEmptyAction } from "@/shared/types/directoryEmpty";

type ClientOptionSeed = Pick<Client, "id" | "client_name">;

export type ClientsTableRowProps = {
  client: Client;
  canEdit: boolean;
  canDelete?: boolean;
  selected?: boolean;
  onToggleSelect?: (clientId: string) => void;
  onEditClient: (client: Client) => void;
};

export type ClientDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  isSaving?: boolean;
  values: ClientFormValues;
  onFieldChange: ClientFieldChange;
  onActiveChange: (isActive: boolean) => void;
  onSave: () => void;
  onDelete?: () => void | Promise<void>;
};

export type ClientsTableProps = {
  /** Shown under the empty message when nothing is filtered. */
  emptyAction?: DirectoryEmptyAction;
  clients: Client[];
  isLoading: boolean;
  canEdit: boolean;
  canDelete?: boolean;
  selectedIds?: string[];
  allVisibleSelected?: boolean;
  isDeleting?: boolean;
  onToggleSelect?: (clientId: string) => void;
  onToggleAllVisible?: () => void;
  onClearSelection?: () => void;
  onBulkDelete?: () => void | Promise<void>;
  onEditClient: (client: Client) => void;
  statusFilter: ActiveStatusFilterId;
  onStatusFilterChange: (
    filter: ActiveStatusFilterId,
  ) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  renewalOnly: boolean;
  onRenewalOnlyChange: (enabled: boolean) => void;
};

export type ClientDialogBasicFieldsProps = {
  values: ClientFormValues;
  onFieldChange: ClientFieldChange;
  disabled?: boolean;
};

export type ClientProfileCardProps = {
  client: Client;
};

export type ClientSalesHistoryPanelProps = {
  lead: { id: string; name: string };
};

export type ClientDetailActionsProps = {
  canEdit: boolean;
  onEdit: () => void;
  onOpenHistory: () => void;
};

export type ClientHistorySheetProps = {
  clientId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export type ClientsRenewalFilterProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
};

export type ClientComboboxProps = {
  value: string;
  onChange: (clientId: string) => void;
  disabled?: boolean;
  activeClientIds?: string[];
  placeholder?: string;
  preload?: boolean;
  seedClient?: ClientOptionSeed | null;
};

export type ClientsTableFiltersProps = Pick<
  ClientsTableProps,
  | "isLoading"
  | "statusFilter"
  | "onStatusFilterChange"
  | "searchQuery"
  | "onSearchQueryChange"
  | "renewalOnly"
  | "onRenewalOnlyChange"
> & {
  /** Bulk-delete bar shown before the filters, when selection is on. */
  bulkBar: ReactNode;
};
