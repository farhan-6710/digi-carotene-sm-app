import { useQuery } from "@tanstack/react-query";

import { AccountCard } from "@/components/account/AccountCard";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useOrganisation } from "@/hooks/organisation/useOrganisation";
import { fetchOrganisation } from "@/services/organisation/organisationService";
import { toE164, whatsAppUrl } from "@/utils/crm/leadPhoneUtils";

const LINK_CLASS = "text-primary hover:underline";

// The number as a link that opens WhatsApp. A number that is not complete stays text
function WhatsAppLink({ number }) {
  const phoneE164 = toE164(number);
  if (!phoneE164) return number;
  return <a href={whatsAppUrl(phoneE164)} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>{number}</a>;
}

// How a client reaches the agency. contactName: the person who looks after them, when there is one
export function ContactAgencyCard({ contactName }) {
  const { organisation_name } = useOrganisation();

  // Fetch the contact details using the organisation API
  const organisationQuery = useQuery({ queryKey: QUERY_KEYS.ORGANISATION, queryFn: fetchOrganisation });
  const { phone, whatsapp, email, address, working_hours } = organisationQuery.data ?? {};

  if (organisationQuery.isPending) {
    return (
      <div className="raised-card px-4 py-2 sm:px-5">
        <RowsSkeleton rows={5} />
      </div>
    );
  }

  const rows = [
    { label: "Your contact", value: contactName },
    { label: "Phone", value: phone && <a href={`tel:${toE164(phone) ?? phone}`} className={LINK_CLASS}>{phone}</a>, hint: working_hours },
    { label: "WhatsApp", value: whatsapp && <WhatsAppLink number={whatsapp} /> },
    { label: "Email", value: email && <a href={`mailto:${email}`} className={LINK_CLASS}>{email}</a> },
    { label: "Office", value: address },
    { label: "Working hours", value: !phone && working_hours },
  ].filter((row) => row.value);

  return (
    <>
      {organisationQuery.isError ? (
        <ErrorBanner message={organisationQuery.error.message} onRetry={() => void organisationQuery.refetch()} />
      ) : null}
      {rows.length > 0 ? <AccountCard title={`Contact ${organisation_name}`} rows={rows} /> : null}
    </>
  );
}
