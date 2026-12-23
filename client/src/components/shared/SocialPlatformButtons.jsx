import {
  SOCIAL_PLATFORM_BUTTON_BASE_CLASS,
  SOCIAL_PLATFORM_INACTIVE_CLASS,
  SOCIAL_PLATFORMS,
} from "@/constants/shared/socialPlatforms";
import { cn } from "@/lib/utils";
import { toExternalUrl } from "@/utils/shared/externalUrl";

// A round button for each social network that has a link
export function SocialPlatformButtons({
  socials,
  className,
}) {
  return (
    <div className={cn("flex flex-nowrap items-center gap-1.5", className)}>
      {SOCIAL_PLATFORMS.map(({ key, label, Icon, activeClassName }) => {
        const url = socials?.[key]?.trim();
        const isLinked = Boolean(url);

        const buttonClassName = cn(
          SOCIAL_PLATFORM_BUTTON_BASE_CLASS,
          isLinked ? activeClassName : SOCIAL_PLATFORM_INACTIVE_CLASS,
        );

        const icon = <Icon className="size-4" aria-hidden="true" />;

        if (isLinked && url) {
          return (
            <a
              key={key}
              href={toExternalUrl(url)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClassName}
              aria-label={`Open ${label} profile`}
              title={label}
            >
              {icon}
            </a>
          );
        }

        return (
          <span
            key={key}
            className={buttonClassName}
            aria-label={`${label} — not linked`}
            title={`${label} — not linked`}
          >
            {icon}
          </span>
        );
      })}
    </div>
  );
}
