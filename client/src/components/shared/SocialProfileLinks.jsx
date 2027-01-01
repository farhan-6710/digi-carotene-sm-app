import { SOCIAL_PLATFORMS } from "@/constants/shared/socialPlatforms";
import { ButtonTooltip } from "@/components/shared/ButtonTooltip";
import { cn } from "@/lib/utils";
import { toExternalUrl } from "@/utils/shared/externalUrl";

const BUTTON_CLASS = "relative touch-area inline-flex size-8 items-center justify-center rounded-md border transition-colors";

// A button for each social network, faded when it has no link
export function SocialProfileLinks({ socials }) {
  return (
    <div className="flex flex-nowrap items-center gap-1.5">
      {SOCIAL_PLATFORMS.map(({ key, label, Icon, activeClassName }) => {
        const url = toExternalUrl(socials?.[key]);
        const notLinkedText = `${label} — not linked`;

        return (
          <ButtonTooltip key={key} label={url ? label : notLinkedText}>
            {url ? (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(BUTTON_CLASS, activeClassName)}
                aria-label={`Open ${label} profile`}
              >
                <Icon className="size-4" aria-hidden="true" />
              </a>
            ) : (
              <span
                className={cn(BUTTON_CLASS, "border-border/60 bg-muted/40 text-muted-foreground/40")}
                aria-label={notLinkedText}
              >
                <Icon className="size-4" aria-hidden="true" />
              </span>
            )}
          </ButtonTooltip>
        );
      })}
    </div>
  );
}
