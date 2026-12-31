import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { IntakeForm } from "@/components/share/IntakeForm";
import { ShareLayout } from "@/components/share/ShareLayout";
import { FadeIn } from "@/components/shared/FadeIn";
import { MessageCard } from "@/components/site/MessageCard";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePageInfo } from "@/hooks/site/usePageInfo";
import { fetchIntakeForm } from "@/services/share/shareService";

// The public form of an organisation, for a guest. What is sent becomes a lead
export function IntakeFormPage() {
  const { token } = useParams();
  const [isSent, setIsSent] = useState(false);

  // Fetch the organisation of the form
  const form = useQuery({ queryKey: QUERY_KEYS.INTAKE_FORM(token), queryFn: () => fetchIntakeForm(token) });
  const organisationName = form.data?.organisation.organisation_name ?? "";
  usePageInfo("Contact", { siteName: organisationName });

  return (
    <ShareLayout shared={form} heading="Contact" isForm>
      {isSent ? (
        <FadeIn className="mx-auto max-w-md">
          <div role="status">
            <MessageCard
              picture="all-caught-up"
              title="Thank you"
              text={`Your message is on its way. ${organisationName} will contact you.`}
            />
          </div>
        </FadeIn>
      ) : (
        <IntakeForm token={token} organisationName={organisationName} onSent={() => setIsSent(true)} />
      )}
    </ShareLayout>
  );
}
