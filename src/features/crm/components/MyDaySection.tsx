import { Link } from "react-router";
import { MessageCircle, Phone } from "lucide-react";

import { buildLeadDetailPath } from "@/features/crm/constants/routes";
import type { MyDayFollowUp, MyDayMeeting, MyDayNewLead } from "@/features/crm/types/types";
import { formatIstDateTime, isPastDue } from "@/features/crm/utils/leadListFormatUtils";
import { whatsAppUrl } from "@/features/crm/utils/leadPhoneUtils";
import { Button } from "@/shared/ui/button";

type Row = {
  id: string;
  leadId: string;
  name: string;
  phone: string | null;
  meta: string;
  overdue?: boolean;
  onLog?: () => void;
  onReschedule?: () => void;
  /** Primary CTA label when onLog is set (defaults to "Log outcome"). */
  logLabel?: string;
};

function toRows(
  overdue: MyDayFollowUp[],
  dueToday: MyDayFollowUp[],
  fresh: MyDayNewLead[],
  meetings: MyDayMeeting[],
): { title: string; rows: Row[]; empty: string }[] {
  const followUp = (row: MyDayFollowUp, overdue: boolean): Row => ({
    id: row.id,
    leadId: row.lead_id,
    name: row.lead?.name ?? "Lead",
    phone: row.lead?.phone_e164 ?? null,
    meta: formatIstDateTime(row.due_at) || "No time",
    overdue,
    onLog: undefined,
    onReschedule: undefined,
  });
  return [
    {
      title: "Overdue",
      empty: "Nothing overdue.",
      rows: overdue.map((row) => followUp(row, true)),
    },
    {
      title: "Due today",
      empty: "Nothing due today.",
      rows: dueToday.map((row) => followUp(row, isPastDue(row.due_at))),
    },
    {
      title: "New uncontacted",
      empty: "No new leads waiting for a first call.",
      rows: fresh.map((lead) => ({
        id: lead.id,
        leadId: lead.id,
        name: lead.name,
        phone: lead.phone_e164,
        meta: "Never contacted",
        logLabel: "Log first contact",
      })),
    },
    {
      title: "Meetings today",
      empty: "No meetings today.",
      rows: meetings.map((meeting) => ({
        id: meeting.id,
        leadId: meeting.lead_id,
        name: meeting.lead?.name ?? meeting.title,
        phone: meeting.lead?.phone_e164 ?? null,
        meta: `${meeting.title} · ${meeting.from_time}`,
      })),
    },
  ];
}

export function MyDaySections({
  overdue,
  dueToday,
  newLeads,
  meetings,
  onLog,
  onLogNew,
  onReschedule,
}: {
  overdue: MyDayFollowUp[];
  dueToday: MyDayFollowUp[];
  newLeads: MyDayNewLead[];
  meetings: MyDayMeeting[];
  onLog: (row: MyDayFollowUp | MyDayMeeting) => void;
  onLogNew: (lead: MyDayNewLead) => void;
  onReschedule: (leadId: string) => void;
}) {
  const sections = toRows(overdue, dueToday, newLeads, meetings);
  sections[0].rows.forEach((row, index) => {
    row.onLog = () => onLog(overdue[index]);
    row.onReschedule = () => onReschedule(overdue[index].lead_id);
  });
  sections[1].rows.forEach((row, index) => {
    row.onLog = () => onLog(dueToday[index]);
    row.onReschedule = () => onReschedule(dueToday[index].lead_id);
  });
  sections[2].rows.forEach((row, index) => {
    row.onLog = () => onLogNew(newLeads[index]);
  });
  sections[3].rows.forEach((row, index) => {
    row.onLog = () => onLog(meetings[index]);
  });

  return (
    <div className="space-y-6">
      {sections.map((section) => (
        <section key={section.title} className="space-y-2">
          <h2 className="text-sm font-semibold">{section.title}</h2>
          {section.rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">{section.empty}</p>
          ) : (
            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
              {section.rows.map((row) => (
                <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <Link to={buildLeadDetailPath(row.leadId)} className="font-medium hover:underline">
                      {row.name}
                    </Link>
                    <p className={row.overdue ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>
                      {row.meta}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {row.phone ? (
                      <Button asChild type="button" size="sm" variant="outline">
                        <a href={`tel:${row.phone}`}><Phone className="size-3.5" /> Call</a>
                      </Button>
                    ) : null}
                    {row.phone ? (
                      <Button asChild type="button" size="sm" variant="outline">
                        <a href={whatsAppUrl(row.phone)} target="_blank" rel="noreferrer">
                          <MessageCircle className="size-3.5" /> WhatsApp
                        </a>
                      </Button>
                    ) : null}
                    {row.onLog ? (
                      <Button type="button" size="sm" onClick={row.onLog}>
                        {row.logLabel ?? "Log outcome"}
                      </Button>
                    ) : null}
                    {row.onReschedule ? (
                      <Button type="button" size="sm" variant="outline" onClick={row.onReschedule}>
                        Reschedule
                      </Button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
