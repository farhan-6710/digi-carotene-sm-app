import { ChevronDown, Download, RotateCcw, Tag, Trash2 } from "lucide-react";

import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadsBulkBarProps } from "@/features/crm/types/boardImportComponents";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

/** Shown when leads are selected (spec E5-S3). Each action respects role permissions. */
export function LeadsBulkBar(props: LeadsBulkBarProps) {
  const { stages } = useCrmConfig();
  const { count, matchingCount, isWorking, showDeleted } = props;
  if (count === 0) return null;

  return (
    <div className="space-y-2 rounded-2xl border border-primary/30 bg-primary/5 px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-2 text-sm font-semibold text-foreground">{count} selected</span>
        {showDeleted ? (
          <Button size="sm" className="rounded-full" disabled={isWorking || !props.canDelete} onClick={props.onRestore}>
            <RotateCcw className="size-4" /> Restore
          </Button>
        ) : (
          <>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="outline" className="rounded-full" disabled={isWorking}>
                  Change stage <ChevronDown className="size-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="max-h-72 overflow-y-auto">
                {stages.map((stage) => (
                  <DropdownMenuItem key={stage.key} onSelect={() => props.onStage(stage.key)}>
                    {stage.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            {props.canReassign ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" variant="outline" className="rounded-full" disabled={isWorking}>
                    Assign owner <ChevronDown className="size-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="max-h-72 overflow-y-auto">
                  {props.ownerOptions.map((owner) => (
                    <DropdownMenuItem key={owner.value} onSelect={() => props.onAssign(owner.value)}>
                      {owner.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
            <Button size="sm" variant="outline" className="rounded-full" disabled={isWorking} onClick={props.onTag}>
              <Tag className="size-4" /> Add tag
            </Button>
            {props.canExport ? (
              <Button size="sm" variant="outline" className="rounded-full" disabled={isWorking} onClick={props.onExport}>
                <Download className="size-4" /> Export CSV
              </Button>
            ) : null}
            {props.canDelete ? (
              <Button size="sm" variant="destructive" className="rounded-full" disabled={isWorking} onClick={props.onDelete}>
                <Trash2 className="size-4" /> Delete
              </Button>
            ) : null}
          </>
        )}
        <Button size="sm" variant="ghost" className="ml-auto rounded-full" disabled={isWorking} onClick={props.onClear}>
          Clear
        </Button>
      </div>
      {props.allRenderedSelected && !props.allMatchingSelected && matchingCount > count ? (
        <p className="text-xs text-muted-foreground">
          All {count} leads on this page are selected.{" "}
          <button type="button" className="font-semibold text-primary underline-offset-2 hover:underline" onClick={props.onSelectAllMatching}>
            Select all {matchingCount} matching
          </button>
        </p>
      ) : null}
    </div>
  );
}
