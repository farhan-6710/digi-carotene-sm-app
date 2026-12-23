import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { CRM_SHEET_ACTIVITY_KIND_LABELS } from "@/constants/crm/crmActivitySheet";
import { TransitionLink } from "@/components/layout/TransitionLink";

// One activity in the Work panel. It opens the lead
export function CrmActivitySheetRow({
  activity,
  onNavigate,
}) {
  return (
    <TransitionLink
      to={buildLeadDetailPath(activity.leadId)}
      onClick={onNavigate}
      className="block rounded-lg px-1 py-3 transition-colors hover:bg-muted/40"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 truncate text-sm font-medium text-foreground">
          {activity.title}
        </p>
        <span className="shrink-0 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
          {CRM_SHEET_ACTIVITY_KIND_LABELS[activity.kind]}
        </span>
      </div>
      <p className="mt-1 truncate text-xs text-muted-foreground">
        {activity.leadName}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {activity.meta}
      </p>
    </TransitionLink>
  );
}
