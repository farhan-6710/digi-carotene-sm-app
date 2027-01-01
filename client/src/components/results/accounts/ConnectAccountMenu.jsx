import { Megaphone, Plus, Share2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

// The button that connects an account, with the two kinds. onChoose gets "social" or "ads"
export function ConnectAccountMenu({ onChoose }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="primary">
          <Plus aria-hidden="true" />
          {/* On a phone the short text fits beside the title, so the tabs of Settings do not move down */}
          <span>
            Connect<span className="max-sm:sr-only"> account</span>
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuItem onSelect={() => onChoose("social")}>
          <Share2 className="size-4" aria-hidden="true" /> Instagram or Facebook
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onChoose("ads")}>
          <Megaphone className="size-4" aria-hidden="true" /> Meta or Google ads
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
