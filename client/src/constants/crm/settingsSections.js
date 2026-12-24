import { Briefcase, Building2, CalendarClock, Columns3, MapPin, Megaphone, Route, Upload, XCircle } from "lucide-react";

export const CRM_SETTINGS_SECTION_PARAM = "section";

// The sections of the CRM settings, and the permission to see each
export const CRM_SETTINGS_SECTIONS = [
  { id: "pipeline", label: "Pipeline stages", Icon: Columns3, access: "viewCrmSettings" },
  { id: "source", label: "Lead sources", Icon: Megaphone, access: "viewCrmSettings" },
  { id: "lost_reason", label: "Lost reasons", Icon: XCircle, access: "viewCrmSettings" },
  { id: "service", label: "Services", Icon: Briefcase, access: "viewCrmSettings" },
  { id: "industry", label: "Industries", Icon: Building2, access: "viewCrmSettings" },
  { id: "city", label: "Cities", Icon: MapPin, access: "viewCrmSettings" },
  { id: "assignment", label: "Assignment rules", Icon: Route, access: "viewCrmSettings" },
  { id: "alerts", label: "Follow-up defaults", Icon: CalendarClock, access: "viewCrmSettings" },
  { id: "import", label: "Import", Icon: Upload, access: "importExportLeads" },
];
