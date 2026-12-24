import { Link } from "react-router";

import { DataTable } from "@/components/shared/DataTable";
import { POSTS_TOP_CLIENTS_TABLE } from "@/constants/analytics-reports/postsTopClientsTable";
import { POSTS_PATH } from "@/constants/routes/postsRoutes";
import { cn } from "@/lib/utils";

// On a phone the three numbers share one row
const PHONE_CELL_CLASS = "max-md:basis-[calc((100%-32px)/3)]!";

// The clients with the most posts, with how many are posted and how many are not
export function PostsTopClientsTable({ clients }) {
  return (
    <DataTable
      title={POSTS_TOP_CLIENTS_TABLE.title}
      description={POSTS_TOP_CLIENTS_TABLE.description}
      gridClass={POSTS_TOP_CLIENTS_TABLE.gridClass}
      columns={POSTS_TOP_CLIENTS_TABLE.columns}
      emptyMessage={POSTS_TOP_CLIENTS_TABLE.emptyMessage}
      isEmpty={clients.length === 0}
      actions={
        <Link to={POSTS_PATH} className="w-full text-sm font-medium text-primary hover:underline sm:w-auto">
          View all <span aria-hidden="true">↗</span>
        </Link>
      }
    >
      {clients.map((client, index) => (
        <div
          key={client.name}
          className={cn(
            "grid items-center gap-4 px-4 py-3 sm:px-5",
            POSTS_TOP_CLIENTS_TABLE.gridClass,
            index === 0 && "bg-primary/5",
          )}
        >
          <div className="flex items-center gap-2 text-sm font-medium text-foreground max-md:flex-nowrap! max-md:basis-full!">
            <span
              className={cn(
                "inline-flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                index === 0
                  ? "raised-icon [--face:var(--primary)] text-primary-foreground"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {index + 1}
            </span>
            {client.name}
          </div>
          <div
            className={cn(
              PHONE_CELL_CLASS,
              "text-right text-sm",
              index === 0 ? "font-semibold text-primary" : "text-foreground",
            )}
          >
            {client.posts}
          </div>
          <div className={cn(PHONE_CELL_CLASS, "text-right text-sm text-status-done")}>
            {client.posted}
          </div>
          <div className={cn(PHONE_CELL_CLASS, "text-right text-sm text-status-editing")}>
            {client.backlogs}
          </div>
        </div>
      ))}
    </DataTable>
  );
}
