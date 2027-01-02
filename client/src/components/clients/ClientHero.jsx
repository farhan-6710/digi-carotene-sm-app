import { Link } from "react-router";

import { ClientDetailActions } from "@/components/clients/ClientDetailActions";
import { ContactButtons } from "@/components/shared/ContactButtons";
import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { PersonName } from "@/components/shared/PersonName";
import { DetailFact } from "@/components/shared/DetailFact";
import { DetailHero } from "@/components/shared/DetailHero";
import { DetailNextStep } from "@/components/shared/DetailNextStep";
import { DetailNumbers } from "@/components/shared/DetailNumbers";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { Button } from "@/components/ui/button";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { usePermission } from "@/hooks/shared/usePermission";
import { getClientStatus } from "@/utils/clients/clientStatus";
import { buildClientNumbers } from "@/utils/clients/clientNumbers";

// What to do next for a client, with one button. It is the last row of the top card. step: made by getClientNextStep
function ClientNextStep({ client, step, onEdit }) {
  const { can } = usePermission();
  const canOpen = step.to && (!step.permission || can(step.permission));
  const canEdit = !step.to && can("clients.update", client);

  const button = canOpen ? (
    <Button asChild variant="accent">
      <Link to={step.to}>{step.action}</Link>
    </Button>
  ) : (
    <Button type="button" variant="accent" onClick={onEdit}>
      {step.action}
    </Button>
  );

  return <DetailNextStep button={canOpen || canEdit ? button : null}>{step.text}</DetailNextStep>;
}

// The top card of a client: who they are, how to reach them, how it goes this month and what to do next.
// posts: undefined when they did not load, null for a person who may not see them. nextStep: made by getClientNextStep
export function ClientHero({ client, posts, plans, nextStep, back, onEdit, onDeleted }) {
  const { picklistLabel } = useCrmSettings();
  const services = client.services.map((key) => picklistLabel("service", key)).join(", ");
  const owner = client.account_owner?.member_name;

  const numbers = buildClientNumbers(client, posts, plans);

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
