import { Button } from "@/components/ui/button";

// How many leads are selected, how many of them this person may change, and "Select all" for the leads on other pages
export function LeadsSelectedCount({ selection, matchingCount, changeableCount }) {
  const count = selection.selectedLeads.length;

  return (
    <>
      <span className="font-semibold">{count} selected</span>
      {changeableCount < count ? (
        <span role="status" className="text-xs text-muted-foreground">
          You may change {changeableCount} of them
        </span>
      ) : null}
      {selection.isPageSelected && matchingCount > count ? (
        <Button size="inline" variant="link" onClick={selection.selectAll}>
          Select all {matchingCount}
        </Button>
      ) : null}
    </>
  );
}
