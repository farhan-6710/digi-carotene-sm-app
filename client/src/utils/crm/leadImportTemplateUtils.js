import { LEAD_IMPORT_FIELD_LABELS, LEAD_IMPORT_FIELDS } from "@/constants/crm/leadImport";
import { downloadCsv } from "@/utils/crm/csvUtils";

/** Header-only CSV whose column names auto-map on import. */
export function leadImportTemplateHeaders() {
  return LEAD_IMPORT_FIELDS.map((field) => LEAD_IMPORT_FIELD_LABELS[field].replace(" *", ""));
}

export function downloadLeadImportTemplate() {
  downloadCsv("lead-import-template.csv", [leadImportTemplateHeaders()]);
}
