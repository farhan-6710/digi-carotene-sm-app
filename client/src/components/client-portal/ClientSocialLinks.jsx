import {
  FacebookIcon,
  InstagramIcon,
  LinkedinIcon,
  YoutubeIcon,
} from "@/constants/shared/socialIcons";
import { mergeProjectSocials } from "@/utils/client-portal/mergeProjectSocials";
import { formatSocialUrl } from "@/utils/shared/formatSocialUrl";

const socialEntries = [
  { key: "instagram", label: "Instagram", Icon: InstagramIcon },
  { key: "facebook", label: "Facebook", Icon: FacebookIcon },
  { key: "linkedin", label: "LinkedIn", Icon: LinkedinIcon },
  { key: "youtube", label: "YouTube", Icon: YoutubeIcon },
];

// Buttons to the social profiles of the client, from the links on their projects
export function ClientSocialLinks({ projects }) {
  const socials = mergeProjectSocials(projects);
  const links = socialEntries.filter(({ key }) => socials[key]);

  if (links.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No social profiles on file yet.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {links.map(({ key, label, Icon }) => (
        <a
          key={key}
          href={formatSocialUrl(socials[key])}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-muted/30 px-3 py-2 text-xs font-medium text-foreground transition hover:bg-muted/60"
        >
          <span className="flex size-7 items-center justify-center rounded-lg border border-border bg-card">
            <Icon className="size-4" />
          </span>
          {label}
        </a>
      ))}
    </div>
  );
}
