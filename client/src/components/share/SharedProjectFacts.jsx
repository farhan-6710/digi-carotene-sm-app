import { format, parseISO } from "date-fns";

import { FadeIn } from "@/components/shared/FadeIn";
import { SOCIAL_PLATFORMS } from "@/constants/shared/socialPlatforms";
import { cn } from "@/lib/utils";
import { toExternalUrl } from "@/utils/shared/externalUrl";

const formatDay = (day) => (day ? format(parseISO(day), "MMM d, yyyy") : null);

// The channels of a project that have a link, by name
function ChannelLinks({ socials }) {
  return (
    <span className="flex flex-wrap gap-x-4 gap-y-2">
      {SOCIAL_PLATFORMS.filter(({ key }) => socials?.[key]?.trim()).map(({ key, label, Icon }) => (
        <a
          key={key}
          href={toExternalUrl(socials[key].trim())}
          target="_blank"
          rel="noopener noreferrer"
          className="relative touch-area inline-flex items-center gap-1.5 text-primary hover:underline"
        >
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </a>
      ))}
    </span>
  );
}

// The facts at the top of a shared project. What is not known is left out
export function SharedProjectFacts({ project }) {
  const hasChannels = SOCIAL_PLATFORMS.some(({ key }) => project.socials?.[key]?.trim());
  const facts = [
    { label: "Client", value: project.clients?.client_name },
    { label: "Manager", value: project.team_members?.member_name },
    { label: "Start", value: formatDay(project.start_date) },
    { label: "Due", value: formatDay(project.eta_date) },
    { label: "Channels", value: hasChannels ? <ChannelLinks socials={project.socials} /> : null },
  ].filter(({ value }) => value);

  if (!facts.length) return null;
  return (
    <FadeIn as="dl" className="grid grid-cols-2 gap-x-6 gap-y-4 raised-card px-4 py-4 sm:flex sm:flex-wrap sm:gap-x-12 sm:px-5">
      {facts.map(({ label, value }) => (
        <div key={label} className={cn("min-w-0", label === "Channels" && "max-sm:col-span-2")}>
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="mt-1 wrap-anywhere">{value}</dd>
        </div>
      ))}
    </FadeIn>
  );
}
