import { TransitionLink } from "@/components/layout/TransitionLink";
import { BRAND } from "@/constants/shared/brand";

// The logo at the top of the sidebar, with the name of the portal below it. Collapsed, only the symbol
export function SidebarLogo({ config, collapsed, onNavigate }) {
  return (
    <TransitionLink
      to={config.homeLink}
      onClick={onNavigate}
      className="flex h-16 shrink-0 flex-col items-center justify-center gap-1 border-b border-border px-4"
    >
      {collapsed ? (
        <img src={BRAND.logo.mark} alt={BRAND.name} className="h-8 w-auto" />
      ) : (
        <>
          <img src={BRAND.logo.horizontal} alt={BRAND.name} className="h-8 w-auto" />
          <p className="text-[10px] font-semibold uppercase leading-none tracking-wider text-muted-foreground">
            {config.portalLabel}
          </p>
        </>
      )}
    </TransitionLink>
  );
}
