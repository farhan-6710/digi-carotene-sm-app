import { AccountCard } from "@/components/account/AccountCard";
import { mergeProjectSocials } from "@/utils/client-portal/mergeProjectSocials";
import { toExternalUrl } from "@/utils/shared/externalUrl";

const NETWORK_LABELS = { instagram: "Instagram", facebook: "Facebook", linkedin: "LinkedIn", youtube: "YouTube" };

// What the agency has on file for this client. projects: their social media projects, which hold the social profiles
export function BrandDetailsCard({ client, projects }) {
  const website = client.website_name?.trim();
  const profiles = Object.entries(mergeProjectSocials(projects ?? [])).filter(([, url]) => url);

  const rows = [
    { label: "Brand", value: client.client_name },
    { label: "Contact person", value: client.primary_contact_name || "—" },
    { label: "Mobile number", value: client.mobile_number || "—" },
    {
      label: "Website",
      value: website ? (
        <a
          href={toExternalUrl(website)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          {website}
        </a>
      ) : (
        "—"
      ),
    },
    {
      label: "Social profiles",
      value: profiles.length > 0 ? (
        <span className="flex flex-wrap gap-x-4 gap-y-1">
          {profiles.map(([network, url]) => (
            <a
              key={network}
              href={toExternalUrl(url)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              {NETWORK_LABELS[network]}
            </a>
          ))}
        </span>
      ) : (
        "—"
      ),
    },
  ];

  return (
    <AccountCard title="Your brand" rows={rows}>
      <p className="text-muted-foreground">Is something missing or wrong? Tell us, and we change it.</p>
    </AccountCard>
  );
}
