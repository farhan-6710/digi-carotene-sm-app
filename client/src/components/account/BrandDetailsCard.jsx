import { AccountCard } from "@/components/account/AccountCard";
import { ClientSocialLinks } from "@/components/client-portal/ClientSocialLinks";
import { toExternalUrl } from "@/utils/shared/externalUrl";

// What the agency has on file for this client. projects: their social media projects, which hold the social profiles
export function BrandDetailsCard({ client, projects }) {
  const website = client.website_name?.trim();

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
    { label: "Social profiles", value: projects ? <ClientSocialLinks projects={projects} /> : "—" },
  ];

  return (
    <AccountCard title="Your brand" rows={rows}>
      <p className="text-muted-foreground">Is something missing or wrong? Tell us, and we change it.</p>
    </AccountCard>
  );
}
