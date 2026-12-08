import { LEAD_IMPORT_FIELD_LABELS, LEAD_IMPORT_FIELDS } from "@/features/crm/constants/leadImport";
import { downloadCsv } from "@/features/crm/utils/csvUtils";

/** Header-only CSV whose column names auto-map on import. */
export function leadImportTemplateHeaders(): string[] {
  return LEAD_IMPORT_FIELDS.map((field) => LEAD_IMPORT_FIELD_LABELS[field].replace(" *", ""));
}

export function downloadLeadImportTemplate(): void {
  downloadCsv("lead-import-template.csv", [leadImportTemplateHeaders()]);
}
