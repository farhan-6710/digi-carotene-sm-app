import { Check, Ellipsis, Pencil, Trash2, Video } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePermission } from "@/hooks/shared/usePermission";
import { whenOfMeeting } from "@/utils/crm/meetingUtils";
import { istDateString } from "@/utils/crm/istDateUtils";

// Join a meeting, or say how it went. onOpen gets the form to open: edit, done or delete.
// On a phone the buttons are parts of the row itself (contents), so each has its own place there
export function MeetingActions({ meeting, onOpen }) {
  // The lead decides who may change its meetings
  const canUpdate = usePermission().can("leads.update", meeting.lead);
  const isDone = meeting.status === "completed";
  const today = istDateString();
  const isUpcoming = whenOfMeeting(meeting, today) === "upcoming";
  const canJoin = isUpcoming && /^https?:\/\//.test(meeting.meeting_link ?? "");
  // Before its day a meeting has no result yet. The menu still has it, for one that took place earlier
  const showsResult = canUpdate && !isDone && !canJoin && meeting.from_date <= today;
  const name = `${meeting.title}, ${meeting.lead?.name ?? "Lead"}`;

  return (
    <div className="flex items-center justify-end gap-1.5 max-md:contents">
      {canJoin ? (
        <Button asChild size="sm" variant="outline" className="max-md:order-last max-md:w-full">
          <a href={meeting.meeting_link} target="_blank" rel="noreferrer" aria-label={`Join: ${name}`}>
            <Video aria-hidden="true" /> Join
          </a>
        </Button>
      ) : null}
      {showsResult ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="max-md:order-last max-md:w-full"
          aria-label={`Add result: ${name}`}
          onClick={() => onOpen("done")}
        >
          Add result
        </Button>
      ) : null}
      {canUpdate ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" size="icon-sm" variant="ghost" className="max-md:-order-1" aria-label={`More for ${name}`}>
              <Ellipsis />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            {showsResult ? null : (
              <DropdownMenuItem onSelect={() => onOpen("done")}>
                <Check aria-hidden="true" /> {isDone ? "Change result" : "Add result"}
              </DropdownMenuItem>
            )}
            {isDone ? null : (
              <DropdownMenuItem onSelect={() => onOpen("edit")}>
                <Pencil aria-hidden="true" /> Change meeting
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive" onSelect={() => onOpen("delete")}>
              <Trash2 aria-hidden="true" /> Delete meeting
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  );
}
