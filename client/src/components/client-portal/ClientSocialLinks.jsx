import { Share2 } from "lucide-react";

import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { FacebookIcon, InstagramIcon, LinkedinIcon, YoutubeIcon } from "@/constants/shared/socialIcons";
import { mergeProjectSocials } from "@/utils/client-portal/mergeProjectSocials";
import { toExternalUrl } from "@/utils/shared/externalUrl";

const NETWORKS = [
  { id: "instagram", label: "Instagram", Icon: InstagramIcon },
  { id: "facebook", label: "Facebook", Icon: FacebookIcon },
  { id: "linkedin", label: "LinkedIn", Icon: LinkedinIcon },
  { id: "youtube", label: "YouTube", Icon: YoutubeIcon },
];

// The social profiles of the client on Home, from the links on their projects. A click opens the profile in a new tab
export function ClientSocialLinks({ projects }) {
  const links = mergeProjectSocials(projects.data ?? []);

  return (
    <DashboardCard
      icon={Share2}
      title="Your social profiles"
      parts={[{ name: "social profiles", query: projects }]}
      rows={NETWORKS.filter(({ id }) => links[id])}
      renderRow={({ id, label, Icon }) => (
        <li key={id}>
          <a
            href={toExternalUrl(links[id])}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 items-center gap-3 font-medium hover:underline"
          >
            <Icon className="size-4.5" aria-hidden="true" />
            {label}
          </a>
        </li>
      )}
      emptyPicture="nothing-found"
      empty="Your profiles are not linked yet. Send us the links and we add them."
    />
  );
}
