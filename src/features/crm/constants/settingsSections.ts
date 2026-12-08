import { Bell, Briefcase, Building2, Columns3, MapPin, Megaphone, Route, Upload, XCircle } from "lucide-react";

import type { CrmSettingsSection } from "@/features/crm/types/settingsTypes";

export const CRM_SETTINGS_SECTION_PARAM = "section";

/** `access: null` = every CRM user (personal notification toggles live there). */
export const CRM_SETTINGS_SECTIONS: CrmSettingsSection[] = [
  { id: "pipeline", label: "Pipeline stages", Icon: Columns3, access: "viewCrmSettings" },
  { id: "source", label: "Lead sources", Icon: Megaphone, access: "viewCrmSettings" },
  { id: "lost_reason", label: "Lost reasons", Icon: XCircle, access: "viewCrmSettings" },
  { id: "service", label: "Services", Icon: Briefcase, access: "viewCrmSettings" },
  { id: "industry", label: "Industries", Icon: Building2, access: "viewCrmSettings" },
  { id: "city", label: "Cities", Icon: MapPin, access: "viewCrmSettings" },
  { id: "assignment", label: "Assignment rules", Icon: Route, access: "viewCrmSettings" },
  { id: "alerts", label: "Alerts & defaults", Icon: Bell, access: null },
  { id: "import", label: "Import", Icon: Upload, access: "importExportLeads" },
];
