import { Link } from "react-router";

import { DataTable } from "@/components/shared/DataTable";
import { POSTS_TOP_CLIENTS_TABLE } from "@/constants/analytics/postsTopClientsTable";
import { POSTS_MANAGEMENT_PATH } from "@/constants/routes/postsRoutes";
import { cn } from "@/lib/utils";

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
      headerAside={
        <Link to={POSTS_MANAGEMENT_PATH} className="w-full text-sm font-medium text-primary hover:underline sm:w-auto">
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
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <span
              className={cn(
                "inline-flex size-5 items-center justify-center rounded-full text-[10px] font-bold shadow-2xs",
                index === 0
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {index + 1}
            </span>
            {client.name}
          </div>
          <div
            className={cn(
              "text-right font-mono text-sm",
              index === 0 ? "font-semibold text-primary" : "text-foreground",
            )}
          >
            {client.posts}
          </div>
          <div className="text-right font-mono text-sm text-status-posted">
            {client.posted}
          </div>
          <div className="text-right font-mono text-sm text-status-editing">
            {client.backlogs}
          </div>
        </div>
      ))}
    </DataTable>
  );
}
