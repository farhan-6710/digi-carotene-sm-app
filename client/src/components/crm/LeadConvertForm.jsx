import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { LeadConvertFields } from "@/components/crm/LeadConvertFields";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { buildClientDetailPath } from "@/constants/routes/clientsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { convertLead, fetchMatchingClients } from "@/services/crm/leadConvertService";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";
import { leadToConvertValues, toConvertData } from "@/utils/crm/leadConvertUtils";
import { refreshProjects } from "@/utils/projects/refreshProjects";
import { isSalesRole } from "@/utils/shared/salesRoleAccess";
import { showToast } from "@/utils/shared/showToast";

// The fields and buttons inside LeadConvertDialog. They start from the lead each time it opens
export function LeadConvertForm({ lead, onClose }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { teamRole } = useAuth();
  const { memberOptions } = useCrmMembers();
  const [values, setValues] = useState(() => leadToConvertValues(lead));
  const [existingId, setExistingId] = useState(null);

  // Find the clients that look like this lead. They are only a hint, so an error shows nothing
  const matchesQuery = useQuery({
    queryKey: QUERY_KEYS.LEAD_MATCHING_CLIENTS(lead.id),
    queryFn: () => fetchMatchingClients(lead.id),
  });
  const matches = matchesQuery.data ?? [];

  // Make or link the client using the leads API
  const convertMutation = useMutation({
    mutationKey: SAVE_FORM,
    mutationFn: () =>
      convertLead(lead.id, {
        ...toConvertData(lead, values, existingId),
        redirect_to: `${window.location.origin}${buildAuthUrl(AUTH_FORM_TYPES.login)}`,
      }),
    onSuccess: ({ client_id, invite_failed }) => {
      const savedText = existingId ? "Linked to the existing client" : "Lead converted to a client";
      if (invite_failed) showToast("error", `${savedText}, but the invite could not be sent.`);
      else showToast("success", `${savedText}.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLIENTS });
      refreshProjects(queryClient);
      onClose();
      // Sales roles can't open clients, so they stay on the lead
      if (!isSalesRole(teamRole)) navigate(buildClientDetailPath(client_id));
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = convertMutation.isPending;

  return (
    <>
      <DialogHeader>
        <DialogTitle>Convert to client</DialogTitle>
        <DialogDescription>Creates the client from this won lead, in one step.</DialogDescription>
      </DialogHeader>
      {matches.length > 0 ? (
        <div className="space-y-2 rounded-lg border border-border p-3 text-sm">
          <p>A client with a similar name or contact already exists.</p>
          {matches.map((match) => (
            <Button
              key={match.id}
              type="button"
              size="sm"
              variant={existingId === match.id ? "secondary" : "outline"}
              onClick={() => setExistingId(existingId === match.id ? null : match.id)}
            >
              Link to {match.client_name}
            </Button>
          ))}
        </div>
      ) : null}
      <LeadConvertFields
        values={values}
        onFieldChange={(field, value) => setValues({ ...values, [field]: value })}
        memberOptions={memberOptions}
      />
      <DialogFooter>
        <Button type="button" variant="outline" disabled={isSaving} onClick={onClose}>
          Cancel
        </Button>
        <Button type="button" disabled={isSaving || !values.name.trim()} onClick={() => convertMutation.mutate()}>
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {existingId ? "Link client" : "Create client"}
        </Button>
      </DialogFooter>
    </>
  );
}
