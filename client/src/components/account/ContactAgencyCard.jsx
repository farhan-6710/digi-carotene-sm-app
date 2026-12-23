import { AccountCard } from "@/components/account/AccountCard";
import { BRAND } from "@/constants/shared/brand";
import { companyContact } from "@/constants/shared/companyContact";

const LINK_CLASS = "text-primary hover:underline";

// How a client reaches the agency. contactName: the person who looks after them, when there is one
export function ContactAgencyCard({ contactName }) {
  const rows = [
    contactName && { label: "Your contact", value: contactName },
    {
      label: "Phone",
      value: <a href={companyContact.phoneHref} className={LINK_CLASS}>{companyContact.phone}</a>,
      hint: companyContact.hours,
    },
    {
      label: "WhatsApp",
      value: (
        <a href={companyContact.whatsAppHref} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
          {companyContact.whatsApp}
        </a>
      ),
    },
    {
      label: "Email",
      value: <a href={companyContact.emailHref} className={LINK_CLASS}>{companyContact.email}</a>,
    },
    { label: "Office", value: companyContact.address },
  ].filter(Boolean);

  return <AccountCard title={`Contact ${BRAND.name}`} rows={rows} />;
}
