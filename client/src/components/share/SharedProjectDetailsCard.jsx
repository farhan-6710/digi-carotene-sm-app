import { format, parseISO } from "date-fns";
import { Building2, CalendarCheck, CalendarDays, Link2, UserRound } from "lucide-react";

import { DetailsCard } from "@/components/shared/DetailsCard";
import { SOCIAL_PLATFORMS } from "@/constants/shared/socialPlatforms";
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

// The details of a shared project. What is not known is left out
export function SharedProjectDetailsCard({ project }) {
  const hasChannels = SOCIAL_PLATFORMS.some(({ key }) => project.socials?.[key]?.trim());
  const details = [
    { label: "Client", value: project.clients?.client_name, icon: Building2 },
    { label: "Manager", value: project.team_members?.member_name, icon: UserRound },
    { label: "Channels", value: hasChannels ? <ChannelLinks socials={project.socials} /> : null, icon: Link2 },
    { label: "Due", value: formatDay(project.eta_date), icon: CalendarCheck },
    { label: "Start", value: formatDay(project.start_date), icon: CalendarDays },
  ].filter(({ value }) => value);

  return details.length > 0 ? <DetailsCard details={details} /> : null;
}
