import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { buildClientDetailPath } from "@/features/clients-management/constants/routes";
import { buildLeadDetailPath } from "@/features/crm/constants/routes";
import { useCrmMembers } from "@/features/crm/hooks/useCrmMembers";
import type { ClientMatch, ConvertProjectType, Lead } from "@/features/crm/types/types";
import { sendPortalInvite } from "@/services/auth/authPasswordService";
import {
  convertLeadToClient,
  findClientsByName,
  findLeadDuplicates,
  updateClientContractDates,
} from "@/services/crm/leadActionsService";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { isSalesRole } from "@/shared/utils/salesRoleAccess";
import { showToast } from "@/shared/utils/showToast";

const NO_OWNER = "none";
const FIELD_SELECT = "mt-2 h-9 w-full";

const PROJECTS: { value: ConvertProjectType; label: string }[] = [
  { value: "social", label: "Social media" },
  { value: "ads", label: "Ads" },
  { value: "website", label: "Website" },
];

/** Prefills a client from a won lead, with a duplicate-client guard (E3-S1). */
export function LeadConvertDialog({
  lead,
  open,
  onOpenChange,
  onConverted,
}: {
  lead: Lead;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called after a successful convert (before navigation). */
  onConverted?: () => void | Promise<void>;
}) {
  const navigate = useNavigate();
  const { teamRole } = useAuth();
  const { memberOptions } = useCrmMembers();
  const [name, setName] = useState(lead.company || lead.name);
  const [email, setEmail] = useState(lead.email ?? "");
  const [retainer, setRetainer] = useState(lead.expected_value_monthly?.toString() ?? "");
  const [ownerId, setOwnerId] = useState(lead.owner_id ?? NO_OWNER);
  const [makeProject, setMakeProject] = useState(false);
  const [projectType, setProjectType] = useState<ConvertProjectType>("social");
  const [managerId, setManagerId] = useState("");
  const [invite, setInvite] = useState(false);
  const [matches, setMatches] = useState<ClientMatch[]>([]);
  const [existingId, setExistingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    void (async () => {
      const [byContact, byName] = await Promise.all([
        findLeadDuplicates(lead.phone_e164, lead.email, lead.id),
        findClientsByName(lead.company || lead.name),
      ]);
      const fromDupes = byContact
        .filter((row) => row.kind === "client")
        .map((row) => ({ id: row.id, client_name: row.name }));
      const seen = new Set(fromDupes.map((row) => row.id));
      setMatches([...fromDupes, ...byName.filter((row) => !seen.has(row.id))]);
    })();
  }, [open, lead]);

  const save = async () => {
    if (invite && !email.trim()) {
      showToast("error", "An email is required to invite the client.");
      return;
    }
    setIsSaving(true);
    try {
      const clientId = await convertLeadToClient({
        leadId: lead.id,
        existingClientId: existingId,
        client: {
          client_name: name.trim(),
          primary_contact_name: lead.name,
          mobile_number: lead.phone,
          email: email.trim() || null,
          website_name: null,
          services: lead.service_interest,
          retainer_monthly: retainer.trim() === "" ? null : Number(retainer),
          account_owner_id: ownerId === NO_OWNER ? null : ownerId,
        },
        project:
          makeProject && managerId
            ? { type: projectType, project_name: name.trim(), manager_id: managerId }
            : null,
      });
      await updateClientContractDates(clientId, null, null);
      if (invite && email.trim()) await sendPortalInvite(email);
      showToast(
        "success",
        existingId ? "Linked to the existing client." : "Lead converted to a client.",
      );
      onOpenChange(false);
      await onConverted?.();
      // Sales roles are bounced off Clients by TeamLayout — stay on the lead instead.
      if (isSalesRole(teamRole)) {
        navigate(buildLeadDetailPath(lead.id), { replace: true });
      } else {
        navigate(buildClientDetailPath(clientId));
      }
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Conversion failed.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isSaving && onOpenChange(next)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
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
        <label className="block text-xs font-semibold text-muted-foreground">
          Client name
          <input value={name} onChange={(event) => setName(event.target.value)} className={cn(formFieldClassName, "mt-2")} />
        </label>
        <label className="block text-xs font-semibold text-muted-foreground">
          Email
          <input value={email} onChange={(event) => setEmail(event.target.value)} className={cn(formFieldClassName, "mt-2")} />
        </label>
        <label className="block text-xs font-semibold text-muted-foreground">
          Retainer (₹ / month)
          <input value={retainer} onChange={(event) => setRetainer(event.target.value)} className={cn(formFieldClassName, "mt-2")} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={makeProject} onCheckedChange={(checked) => setMakeProject(checked === true)} />
          Create first project
        </label>
        {makeProject ? (
          <div className="grid gap-2 sm:grid-cols-2">
            <Select value={projectType} onValueChange={(value) => setProjectType(value as ConvertProjectType)}>
              <SelectTrigger className="h-9 w-full" aria-label="Project type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="z-[90]">
                {PROJECTS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={managerId || NO_OWNER}
              onValueChange={(id) => setManagerId(id === NO_OWNER ? "" : id)}
            >
              <SelectTrigger className="h-9 w-full" aria-label="Project manager">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="z-[90]">
                <SelectItem value={NO_OWNER}>No project manager</SelectItem>
                {memberOptions
                  .filter((option) => option.value)
                  .map((option) => (
                    <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={invite} onCheckedChange={(checked) => setInvite(checked === true)} />
          Invite to client portal
        </label>
        <label className="block text-xs font-semibold text-muted-foreground">
          Account owner
          <Select value={ownerId} onValueChange={setOwnerId}>
            <SelectTrigger className={FIELD_SELECT} aria-label="Account owner">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="z-[90]">
              <SelectItem value={NO_OWNER}>Unassigned</SelectItem>
              {memberOptions
                .filter((option) => option.value)
                .map((option) => (
                  <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                ))}
            </SelectContent>
          </Select>
        </label>
        <DialogFooter>
          <Button type="button" variant="outline" disabled={isSaving} onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="button" disabled={isSaving || !name.trim()} onClick={() => void save()}>
            {existingId ? "Link client" : "Create client"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
