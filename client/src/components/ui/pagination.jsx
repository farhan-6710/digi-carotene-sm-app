import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function Pagination({ className, ...props }) {
  return (
    <nav
      aria-label="pagination"
      data-slot="pagination"
      className={cn("flex items-center justify-end", className)}
      {...props}
    />
  );
}

function PaginationContent({ className, ...props }) {
  return <ul data-slot="pagination-content" className={cn("flex items-center gap-1", className)} {...props} />;
}

function PaginationItem(props) {
  return <li data-slot="pagination-item" {...props} />;
}

// One page number. hasTooltip: for a link that is only an icon
function PaginationLink({ isActive, hasTooltip = false, ...props }) {
  return (
    <Button asChild variant="ghost" size="icon-sm" hasTooltip={hasTooltip}>
      <a aria-current={isActive ? "page" : undefined} data-slot="pagination-link" data-active={isActive} {...props} />
    </Button>
  );
}

function PaginationPrevious(props) {
  return (
    <PaginationLink aria-label="Go to previous page" hasTooltip {...props}>
      <ChevronLeftIcon />
    </PaginationLink>
  );
}

function PaginationNext(props) {
  return (
    <PaginationLink aria-label="Go to next page" hasTooltip {...props}>
      <ChevronRightIcon />
    </PaginationLink>
  );
}

function PaginationEllipsis({ className, ...props }) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn("flex size-8 items-center justify-center text-muted-foreground", className)}
      {...props}
    >
      <MoreHorizontalIcon className="size-4" />
    </span>
  );
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
};
