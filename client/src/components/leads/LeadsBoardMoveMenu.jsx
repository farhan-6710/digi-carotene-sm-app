import { ArrowRightLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";

// "Move" on a card of the board: the other stages. It works by keyboard and with a finger, where dragging does not
export function LeadsBoardMoveMenu({ lead, onMove }) {
  const { stages } = useCrmSettings();

  return (
    // A click or key in the menu must not open the lead
    <div onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="sm" aria-label={`Move ${lead.name}`}>
            <ArrowRightLeft aria-hidden="true" />
            Move
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="max-h-80 overflow-y-auto">
          <DropdownMenuLabel>Move to</DropdownMenuLabel>
          {stages
            .filter((stage) => stage.key !== lead.stage)
            .map((stage) => (
              <DropdownMenuItem key={stage.key} onSelect={() => onMove(stage.key)}>
                {stage.label}
              </DropdownMenuItem>
            ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
