import type { useLeadBoardMove } from "@/features/crm/hooks/useLeadBoardMove";
import type { useLeadBulkActions } from "@/features/crm/hooks/useLeadBulkActions";
import type { useLeadDetailPage } from "@/features/crm/hooks/useLeadDetailPage";
import type { useLeadDialog } from "@/features/crm/hooks/useLeadDialog";
import type { useLeadExport } from "@/features/crm/hooks/useLeadExport";
import type { useLeadSavedViews } from "@/features/crm/hooks/useLeadSavedViews";
import type { useLeadsManagement } from "@/features/crm/hooks/useLeadsManagement";
import type { LeadsViewMode } from "@/features/crm/types/settingsTypes";
import type { Lead } from "@/features/crm/types/types";

export type LeadsPageActionsProps = {
  view: LeadsViewMode;
  onViewChange: (view: LeadsViewMode) => void;
  showDeleted: boolean;
  onShowDeletedChange: (showDeleted: boolean) => void;
  canDelete: boolean;
  canImportExport: boolean;
  isExporting: boolean;
  exportDisabled: boolean;
  onImport: () => void;
  onExport: () => void;
  onAdd: () => void;
};

export type LeadsPageDialogsProps = {
  form: ReturnType<typeof useLeadDialog>;
  board: ReturnType<typeof useLeadBoardMove>;
  bulk: ReturnType<typeof useLeadBulkActions>;
  importOpen: boolean;
  onImportOpenChange: (open: boolean) => void;
  existingLeads: Lead[];
  onImported: () => Promise<void>;
};

export type LeadsPageToolbarProps = {
  page: ReturnType<typeof useLeadsManagement>;
  views: ReturnType<typeof useLeadSavedViews>;
  bulk: ReturnType<typeof useLeadBulkActions>;
  exporter: ReturnType<typeof useLeadExport>;
};

export type LeadDetailDialogsProps = {
  page: ReturnType<typeof useLeadDetailPage>;
  lead: Lead;
};
