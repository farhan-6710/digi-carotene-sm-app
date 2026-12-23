import { AccountCard } from "@/components/account/AccountCard";
import { SocialProfileLinks } from "@/components/shared/SocialProfileLinks";
import { mergeProjectSocials } from "@/utils/client-portal/mergeProjectSocials";
import { toExternalUrl } from "@/utils/shared/externalUrl";

// What the agency has on file for this client. projects: their social media projects, which hold the social profiles
export function BrandDetailsCard({ client, projects }) {
  const website = client.website_name?.trim();
  const socials = projects ? mergeProjectSocials(projects) : {};
  const hasSocials = Object.values(socials).some(Boolean);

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
    { label: "Social profiles", value: hasSocials ? <SocialProfileLinks socials={socials} /> : "—" },
  ];

  return (
    <AccountCard title="Your brand" rows={rows}>
      <p className="text-muted-foreground">Is something missing or wrong? Tell us, and we change it.</p>
    </AccountCard>
  );
}
