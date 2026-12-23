import { Link } from "react-router";

import { DetailsCard } from "@/components/clients/DetailsCard";
import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { formatClientDate } from "@/utils/clients/clientAccountUtils";
import { toExternalUrl } from "@/utils/shared/externalUrl";

const LINK_CLASS = "text-primary hover:underline";

// A name, and below it the number to call
function Contact({ name, mobile }) {
  return (
    <>
      {name ? <span className="block">{name}</span> : null}
      {mobile ? (
        <a href={`tel:${mobile}`} className={LINK_CLASS}>
          {mobile}
        </a>
      ) : null}
      {name || mobile ? null : "—"}
    </>
  );
}

// Who to call, the website, the services and the contract of a client, and the lead they came from
export function ClientDetailsCard({ client }) {
  const { picklistLabel } = useCrmConfig();
  const website = client.website_name?.trim();
  const hasSecondContact = client.secondary_contact_name || client.secondary_mobile_number;

  const details = [
    { label: "Contact", value: <Contact name={client.primary_contact_name} mobile={client.mobile_number} /> },
    hasSecondContact && {
      label: "Second contact",
      value: <Contact name={client.secondary_contact_name} mobile={client.secondary_mobile_number} />,
    },
    {
      label: "Website",
      value: website ? (
        <a href={toExternalUrl(website)} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
          {website}
        </a>
      ) : (
        "—"
      ),
    },
    { label: "Services", value: client.services.map((key) => picklistLabel("service", key)).join(", ") || "—" },
    { label: "Contract start", value: formatClientDate(client.contract_start) },
    { label: "Added", value: formatClientDate(client.created_at) },
    client.source_lead_id && {
      label: "Came from",
      // Without access to the CRM the server sends no name
      value: client.source_lead ? (
        <Link to={buildLeadDetailPath(client.source_lead.id)} className={LINK_CLASS}>
          Lead {client.source_lead.name}
        </Link>
      ) : (
        "A lead"
      ),
    },
  ].filter(Boolean);

  return <DetailsCard details={details} />;
}
