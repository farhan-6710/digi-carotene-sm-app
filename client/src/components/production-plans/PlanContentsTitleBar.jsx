import { DataTableTitleBar } from "@/components/shared/DataTableTitleBar";
import { Button } from "@/components/ui/button";

// The top of the contents of a plan: how many there are, and "Show all" while a number card filters them.
// onAddContent: on a phone "Add content" stands here, on a computer at the top of the page. An empty plan has its own
// button below, so it is not passed then
export function PlanContentsTitleBar({ count, isFiltered, onShowAll, onAddContent }) {
  return (
    <DataTableTitleBar
      title="Contents"
      count={count}
      actions={
        isFiltered ? (
          <Button type="button" variant="outline" size="sm" onClick={onShowAll}>
            Show all
          </Button>
        ) : onAddContent ? (
          <Button type="button" variant="accent" size="sm" onClick={onAddContent} className="sm:hidden">
            Add content
          </Button>
        ) : null
      }
    />
  );
}
