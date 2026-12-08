import type { useLeadBulkActions } from "@/features/crm/hooks/useLeadBulkActions";
import type { useLeadDetailPage } from "@/features/crm/hooks/useLeadDetailPage";
import type { useLeadDialog } from "@/features/crm/hooks/useLeadDialog";
import type { useLeadExport } from "@/features/crm/hooks/useLeadExport";
import type { useLeadSavedViews } from "@/features/crm/hooks/useLeadSavedViews";
import type { useLeadsManagement } from "@/features/crm/hooks/useLeadsManagement";
import type { Lead } from "@/features/crm/types/types";

export type LeadsPageActionsProps = {
  showDeleted: boolean;
  canImportExport: boolean;
  isExporting: boolean;
  exportDisabled: boolean;
  onExport: () => void;
  onAdd: () => void;
};

export type LeadsPageDialogsProps = {
  form: ReturnType<typeof useLeadDialog>;
  bulk: ReturnType<typeof useLeadBulkActions>;
};

export type LeadsPageToolbarProps = {
  page: ReturnType<typeof useLeadsManagement>;
  bulk: ReturnType<typeof useLeadBulkActions>;
  exporter: ReturnType<typeof useLeadExport>;
};

export type LeadsTableToolsProps = {
  page: ReturnType<typeof useLeadsManagement>;
  views: ReturnType<typeof useLeadSavedViews>;
  onShowDeleted: () => void;
};

export type LeadDetailDialogsProps = {
  page: ReturnType<typeof useLeadDetailPage>;
  lead: Lead;
};
