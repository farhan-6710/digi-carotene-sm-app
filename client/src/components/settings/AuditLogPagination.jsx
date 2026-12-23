import { Button } from "@/components/ui/button";

// The buttons to the next and previous page of the audit log
export function AuditLogPagination({
  page,
  pageCount,
  total,
  disabled,
  onPageChange,
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-sm text-muted-foreground">
      <span>
        Page {page + 1} of {pageCount} · {total} entries
      </span>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={disabled || page === 0}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={disabled || page + 1 >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
