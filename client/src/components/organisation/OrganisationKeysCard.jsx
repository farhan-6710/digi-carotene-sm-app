import { useQuery } from "@tanstack/react-query";

import { SettingsCard } from "@/components/settings/SettingsCard";
import { OrganisationKeyRow } from "@/components/organisation/OrganisationKeyRow";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { ASSISTANT_NAME } from "@/constants/assistant/assistantChat";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchOrganisationKeys } from "@/services/organisation/organisationService";

// Google's page where a Gemini key is made
const GEMINI_KEYS_ADDRESS = "https://aistudio.google.com/apikey";
const RESULTS_REMOVE_TEXT = "New results can't be loaded without this key. Results you already have stay.";

// The Meta, Google Ads and Gemini keys of the organisation: which are saved, with a field to add or replace each
export function OrganisationKeysCard() {
  // Fetch which keys are saved using the organisation API
  const keysQuery = useQuery({ queryKey: QUERY_KEYS.ORGANISATION_KEYS, queryFn: fetchOrganisationKeys });

  return (
    <SettingsCard
      title="Keys"
      description="Connect Meta and Google Ads to see results for your clients, and Gemini for the assistant."
    >
      {keysQuery.isPending ? <RowsSkeleton rows={3} /> : null}
      {keysQuery.isError ? <ErrorBanner message={keysQuery.error.message} onRetry={() => void keysQuery.refetch()} /> : null}
      {keysQuery.data ? (
        <div className="divide-y">
          <OrganisationKeyRow
            name="meta_key"
            label="Meta key"
            placeholder="Paste your Meta access token"
            isSaved={keysQuery.data.has_meta_key}
            removeText={RESULTS_REMOVE_TEXT}
          />
          <OrganisationKeyRow
            name="google_ads_key"
            label="Google Ads key"
            placeholder="Paste your JSON key file"
            isSaved={keysQuery.data.has_google_ads_key}
            removeText={RESULTS_REMOVE_TEXT}
          />
          <OrganisationKeyRow
            name="gemini_key"
            label="Gemini API key"
            placeholder="Paste your Gemini API key"
            isSaved={keysQuery.data.has_gemini_key}
            removeText={`${ASSISTANT_NAME} can't answer your team and clients without this key.`}
            note={
              <>
                {ASSISTANT_NAME}, the assistant, answers with this key.{" "}
                <a href={GEMINI_KEYS_ADDRESS} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
                  Get a key in Google AI Studio
                </a>
              </>
            }
          />
        </div>
      ) : null}
    </SettingsCard>
  );
}
