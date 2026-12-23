import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { LeadFormContactFields } from "@/components/leads/LeadFormContactFields";
import { LeadFormDetailFields } from "@/components/leads/LeadFormDetailFields";
import { LeadFollowUpPicker } from "@/components/leads/LeadFollowUpPicker";
import { isOpenStage } from "@/utils/crm/leadStageUtils";
import { LeadFormPipelineFields } from "@/components/leads/LeadFormPipelineFields";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { createLead, findLeadDuplicates, updateLead } from "@/services/crm/leadsService";
import { emptyLeadFormValues, leadToFormValues, toLeadData } from "@/utils/crm/leadFormUtils";
import { showToast } from "@/utils/shared/showToast";

// The fields and buttons inside LeadFormDialog. lead: null adds a new one
export function LeadForm({ lead, onClose }) {
  const queryClient = useQueryClient();
  const { teamMemberId } = useAuth();
  const { settings } = useCrmConfig();
  const [values, setValues] = useState(() =>
    lead ? leadToFormValues(lead) : emptyLeadFormValues(teamMemberId ?? "", settings.follow_up_offset_days),
  );
  // The phone and email to look for, set when one of those fields loses focus
  const [contact, setContact] = useState(null);

  // Find leads and clients with the same contact details. It is only a hint, so an error shows nothing
  const duplicatesQuery = useQuery({
    queryKey: QUERY_KEYS.LEAD_DUPLICATES(contact, lead?.id),
    queryFn: () => findLeadDuplicates({ ...contact, exclude_lead_id: lead?.id }),
    enabled: contact !== null,
  });

  // Save the lead using the leads API
  const saveMutation = useMutation({
    mutationKey: SAVE_FORM,
    mutationFn: () => {
      const data = toLeadData(values, lead);
      return lead ? updateLead(lead.id, data) : createLead(data);
    },
    onSuccess: (saved) => {
      const savedText = `"${saved.name}" ${lead ? "updated" : "added"}`;
      if (saved.not_saved.length) {
        const missing = saved.not_saved.join(" and the ");
        showToast("error", `${savedText}, but the ${missing} could not be saved. Add this on the lead page.`);
      } else {
        showToast("success", `${savedText}.`);
      }
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  const changeField = (field, value) => setValues((current) => ({ ...current, [field]: value }));
  const checkDuplicates = () => {
    const { phone, phoneCountry, email } = values;
    setContact(phone.trim() || email.trim() ? { phone, phone_country: phoneCountry, email } : null);
  };

  const fieldProps = { values, onFieldChange: changeField, isEditing: lead !== null, disabled: isSaving };

  return (
    <>
      <DialogHeader className="shrink-0">
        <DialogTitle>{lead ? "Edit Lead" : "Create Lead"}</DialogTitle>
        <DialogDescription>
          Fields marked * are required. Open leads always need a next follow-up.
        </DialogDescription>
      </DialogHeader>

      <div className="flex-1 overflow-y-auto py-1 pr-1">
        <div className="grid gap-4 sm:grid-cols-2">
          <LeadFormContactFields
            {...fieldProps}
            duplicates={duplicatesQuery.data ?? []}
            onContactBlur={checkDuplicates}
          />
          <LeadFormPipelineFields {...fieldProps} />
          {/* An existing lead gets its follow-up note on its own page */}
          {isOpenStage(values.stage) ? (
            <div className="sm:col-span-2">
              <LeadFollowUpPicker
                value={values.followUp}
                onChange={(followUp) => changeField("followUp", followUp)}
                note={values.followUpNote}
                onNoteChange={lead ? undefined : (note) => changeField("followUpNote", note)}
                disabled={isSaving}
              />
            </div>
          ) : null}
          <LeadFormDetailFields {...fieldProps} />
        </div>
      </div>

      <DialogFooter className="shrink-0 border-t border-border/60 pt-4">
        <DialogClose asChild>
          <Button variant="outline" disabled={isSaving}>
            Cancel
          </Button>
        </DialogClose>
        <Button onClick={() => saveMutation.mutate()} disabled={isSaving || !values.name.trim()}>
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {isSaving ? "Saving..." : lead ? "Save Changes" : "Create Lead"}
        </Button>
      </DialogFooter>
    </>
  );
}
