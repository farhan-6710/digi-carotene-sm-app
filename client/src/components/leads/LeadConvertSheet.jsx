import { useId, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { ChoiceButton } from "@/components/shared/ChoiceButton";
import { FormSheet } from "@/components/shared/FormSheet";
import { LeadConvertFields } from "@/components/leads/LeadConvertFields";
import { AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { buildClientDetailPath } from "@/constants/routes/clientsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";
import { usePermission } from "@/hooks/shared/usePermission";
import { convertLead, fetchMatchingClients } from "@/services/leads/leadConvertService";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";
import { leadToConvertValues, toConvertData } from "@/utils/leads/leadConvertForm";
import { refreshProjects } from "@/utils/projects/refreshProjects";
import { getSiteOrigin } from "@/utils/shared/platform";
import { showToast } from "@/utils/shared/showToast";

// Makes a client of a won lead, or links it to a client that is already there. Show it only while it is open
export function LeadConvertSheet({ lead, onClose }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { can } = usePermission();
  const { memberOptions } = useCrmMembers();
  const [savedValues] = useState(() => leadToConvertValues(lead));
  const [values, setValues] = useState(savedValues);
  const indicatorId = useId();
  const [existingId, setExistingId] = useState(null);

  // Find the clients that look like this lead. They are only a hint, so an error shows nothing
  const matchesQuery = useQuery({
    queryKey: QUERY_KEYS.LEAD_MATCHING_CLIENTS(lead.id),
    queryFn: () => fetchMatchingClients(lead.id),
  });
  const matches = matchesQuery.data ?? [];

  // Make or link the client using the leads API
  const convertMutation = useMutation({
    mutationFn: () =>
      convertLead(lead.id, {
        ...toConvertData(lead, values, existingId),
        redirect_to: `${getSiteOrigin()}${buildAuthUrl(AUTH_FORM_TYPES.login)}`,
      }),
    onSuccess: ({ client_id, invite_failed }) => {
      const savedText = existingId ? "Linked to the client" : "The lead is a client now";
      if (invite_failed) showToast("error", `${savedText}, but the invite could not be sent.`);
      else showToast("success", `${savedText}.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLIENTS });
      refreshProjects(queryClient);
      onClose();
      // Who may not open clients stays on the lead
      if (can("clients.read")) navigate(buildClientDetailPath(client_id));
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = convertMutation.isPending;

  return (
    <FormSheet
      title="Convert to client"
      description={`Check the details of ${lead.name} and fill in what is missing.`}
      hasUnsavedChanges={existingId !== null || JSON.stringify(values) !== JSON.stringify(savedValues)}
      isSaving={isSaving}
      canSave={values.name.trim() !== ""}
      saveLabel={existingId ? "Link client" : "Create client"}
      onSave={() => convertMutation.mutate()}
      onClose={onClose}
    >
      {matches.length > 0 ? (
        <div className="space-y-2 rounded-xl border p-card">
          <p>There is already a client with a similar name or contact. Link this lead to it?</p>
          {matches.map((match) => (
            <ChoiceButton
              key={match.id}
              aria-pressed={existingId === match.id}
              isChosen={existingId === match.id}
              indicatorId={indicatorId}
              className="h-auto min-h-8 max-w-full py-1 text-left whitespace-normal"
              onClick={() => setExistingId(existingId === match.id ? null : match.id)}
            >
              Link to {match.client_name}
            </ChoiceButton>
          ))}
        </div>
      ) : null}
      <LeadConvertFields
        values={values}
        onFieldChange={(field, value) => setValues({ ...values, [field]: value })}
        memberOptions={memberOptions}
      />
    </FormSheet>
  );
}
