import { SALES_NOTIFICATION_TOGGLES } from "@/features/settings/constants/salesNotifications";
import { useSalesNotificationPrefs } from "@/features/settings/hooks/useSalesNotificationPrefs";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { TableLoadingState } from "@/shared/components/LoadingSpinner";
import { Switch } from "@/shared/ui/switch";

/** Settings → Notifications "Sales" group (E4-S4), stored in `crm_user_preferences`. */
export function SalesNotificationsCard() {
  const { prefs, isLoading, error, reload, savingKey, toggle } = useSalesNotificationPrefs();

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="border-b border-border pb-4">
        <h2 className="text-xl font-semibold text-primary">Sales notifications</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Choose which CRM reminders and alerts you receive.
        </p>
      </div>

      {isLoading ? <TableLoadingState minHeight={120} /> : null}
      {!isLoading && error ? (
        <div className="pt-4">
          <ErrorBanner message={error} onRetry={() => void reload()} />
        </div>
      ) : null}

      {!isLoading && !error ? (
        <div className="divide-y divide-border">
          {SALES_NOTIFICATION_TOGGLES.map((item) => (
            <div key={item.key} className="flex items-start justify-between gap-4 py-4 last:pb-0">
              <div className="space-y-1">
                <label htmlFor={`sales-${item.key}`} className="text-sm font-medium text-foreground">
                  {item.label}
                </label>
                <p className="text-xs leading-relaxed text-muted-foreground">{item.description}</p>
              </div>
              <Switch
                id={`sales-${item.key}`}
                checked={prefs[item.key]}
                disabled={savingKey !== null}
                onCheckedChange={(checked) => void toggle(item.key, checked)}
                className="mt-0.5 shrink-0 cursor-pointer"
              />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
