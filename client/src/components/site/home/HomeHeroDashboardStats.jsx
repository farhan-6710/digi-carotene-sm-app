import { heroDashboardMeta } from "@/constants/site/hero";
import { getDashboardStatIcon } from "@/utils/site/publicIcons";

// The numbers in the example dashboard. They are made up
export function HomeHeroDashboardStats() {
  return (
    <>
      <div className="flex items-center justify-between border-b border-border/40 pb-4">
        <div>
          <div className="text-xs font-bold text-muted-foreground">{heroDashboardMeta.eyebrow}</div>
          <div className="mt-1 text-xl font-extrabold text-foreground">{heroDashboardMeta.title}</div>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-status-done/10 px-2.5 py-1 text-xs font-semibold text-status-done">
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-status-done opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-status-done" />
          </span>
          Active
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 min-[360px]:gap-4">
        {heroDashboardMeta.stats.map((stat) => {
          const Icon = getDashboardStatIcon(stat.icon);

          return (
            <div key={stat.label} className="rounded-xl border border-primary/30 bg-primary/5 p-4">
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="text-xs font-bold">{stat.label}</span>
                <Icon className="size-4 text-primary" />
              </div>
              <div className="mt-2 text-3xl font-extrabold">{stat.value}</div>
              <div className="mt-1 text-xs text-muted-foreground">{stat.sublabel}</div>
            </div>
          );
        })}
      </div>
    </>
  );
}
