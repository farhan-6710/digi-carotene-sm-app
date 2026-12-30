import { Link } from "react-router";

import { ClientDetailActions } from "@/components/clients/ClientDetailActions";
import { ClientNextStep } from "@/components/clients/ClientNextStep";
import { ContactButtons } from "@/components/shared/ContactButtons";
import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { PersonName } from "@/components/shared/PersonName";
import { DetailFact } from "@/components/shared/DetailFact";
import { DetailHero } from "@/components/shared/DetailHero";
import { DetailNumbers } from "@/components/shared/DetailNumbers";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { getClientStatus } from "@/utils/clients/clientStatus";
import { buildClientNumbers } from "@/utils/clients/clientNumbers";

// The top card of a client: who they are, how to reach them, how it goes this month and what to do next.
// posts: undefined when they did not load, null for a person who may not see them. nextStep: made by getClientNextStep
export function ClientHero({ client, posts, plans, nextStep, back, onEdit, onDeleted }) {
  const { picklistLabel } = useCrmSettings();
  const services = client.services.map((key) => picklistLabel("service", key)).join(", ");
  const owner = client.account_owner?.member_name;

  // A number that opens a page is a link
  const numbers = buildClientNumbers(client, posts, plans).map(({ href, ...number }) => ({
    ...number,
    value: href ? (
      <Link to={href} className="underline decoration-1 underline-offset-4 hover:decoration-2">
        {number.value}
      </Link>
    ) : (
      number.value
    ),
  }));

  return (
    <DetailHero
      back={back}
      picture={<PersonAvatar name={client.client_name} className="size-13 text-base" />}
      eyebrow={services || "Client"}
      title={client.client_name}
      facts={
        <>
          <DetailFact label="Status">
            <StatusLabel {...getClientStatus(client)} />
          </DetailFact>
          {owner ? (
            <DetailFact label="Account owner">
              <span className="text-muted-foreground" aria-hidden="true">Account owner</span>
              <PersonName name={owner} />
            </DetailFact>
          ) : null}
        </>
      }
      actions={<ClientDetailActions client={client} onEdit={onEdit} onDeleted={onDeleted} />}
      nextStep={nextStep ? <ClientNextStep client={client} step={nextStep} onEdit={onEdit} /> : null}
    >
      <ContactButtons phone={client.mobile_number} email={client.email} website={client.website_name?.trim()} />
      {numbers.length > 0 ? <DetailNumbers numbers={numbers} /> : null}
    </DetailHero>
  );
}
