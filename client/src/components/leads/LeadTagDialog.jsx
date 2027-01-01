import { useState } from "react";
import { Tag } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";
import { countLeads } from "@/utils/leads/leadFormats";

// Asks for a tag to add to the selected leads. Show it only while it is open, so it starts empty
export function LeadTagDialog({ count, isSaving, onCancel, onConfirm }) {
  const [tag, setTag] = useState("");

  return (
    <Modal
      open
      onOpenChange={() => !isSaving && onCancel()}
      icon={Tag}
      title={`Add tag to ${countLeads(count)}`}
      description="Leads that already have this tag are left as they are."
      footer={
        <>
          <Button type="button" variant="outline" disabled={isSaving} onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" disabled={isSaving || !tag.trim()} onClick={() => onConfirm(tag.trim())}>
            {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
            Add tag
          </Button>
        </>
      }
    >
      <label className={FIELD_LABEL_CLASS}>
        Tag
        <Input className="mt-2" value={tag} onChange={(event) => setTag(event.target.value)} placeholder="diwali-offer" disabled={isSaving} autoFocus />
      </label>
    </Modal>
  );
}
