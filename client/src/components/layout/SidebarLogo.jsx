import { TransitionLink } from "@/components/layout/TransitionLink";

// The logo and name at the top of the sidebar
export function SidebarLogo({ config, collapsed, onNavigate }) {
  const nameParts = config.brandName.split(" ");

  return (
    <TransitionLink
      to={config.homeLink}
      onClick={onNavigate}
      className="flex h-16 shrink-0 items-center justify-center border-b border-border px-4"
    >
      <div
        className={
          collapsed
            ? "flex items-center justify-center"
            : "flex items-center justify-center gap-3"
        }
      >
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground shadow-sm">
          {config.initials}
        </div>
        <div className={collapsed ? "sr-only" : "min-w-0 text-left"}>
          <div className="truncate text-xl font-bold leading-none tracking-tight">
            <span className="text-primary">{nameParts[0]}</span>
            {nameParts.length > 1 ? (
              <span className="text-accent">
                {" "}
                {nameParts.slice(1).join(" ")}
              </span>
            ) : null}
          </div>
          {config.brandSubtitle ? (
            <p className="mt-0.5 truncate text-[10px] font-semibold uppercase leading-none tracking-wider text-muted-foreground">
              {config.brandSubtitle}
            </p>
          ) : null}
        </div>
      </div>
    </TransitionLink>
  );
}
