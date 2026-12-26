import { Briefcase, Building2, CalendarClock, Columns3, MapPin, Megaphone, Route, Upload, XCircle } from "lucide-react";

export const CRM_SETTINGS_SECTION_PARAM = "section";

// The sections of the CRM settings, and the permission to see each
export const CRM_SETTINGS_SECTIONS = [
  { id: "pipeline", label: "Pipeline stages", Icon: Columns3, permission: "crmSettings.read" },
  { id: "source", label: "Lead sources", Icon: Megaphone, permission: "crmSettings.read" },
  { id: "lost_reason", label: "Lost reasons", Icon: XCircle, permission: "crmSettings.read" },
  { id: "service", label: "Services", Icon: Briefcase, permission: "crmSettings.read" },
  { id: "industry", label: "Industries", Icon: Building2, permission: "crmSettings.read" },
  { id: "city", label: "Cities", Icon: MapPin, permission: "crmSettings.read" },
  { id: "assignment", label: "Assignment rules", Icon: Route, permission: "crmSettings.read" },
  { id: "alerts", label: "Follow-up defaults", Icon: CalendarClock, permission: "crmSettings.read" },
  { id: "import", label: "Import", Icon: Upload, permission: "leads.import" },
];
