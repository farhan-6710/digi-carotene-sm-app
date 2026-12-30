import { DashboardCardLink } from "@/components/dashboard/DashboardCardLink";
import { DataTable } from "@/components/shared/DataTable";
import { POSTS_PATH } from "@/constants/routes/postsRoutes";
import { cn } from "@/lib/utils";

const GRID_CLASS = "grid-cols-[minmax(0,1.4fr)_minmax(0,0.7fr)_minmax(0,0.8fr)_minmax(0,0.6fr)]";

// On a phone the three numbers share one row
const PHONE_CELL_CLASS = "max-md:basis-[calc((100%-32px)/3)]!";

// The clients with the most posts, with how many are posted and how many are not
export function PostsTopClientsTable({ clients }) {
  return (
    <DataTable
      title="Clients with the most posts"
      gridClass={GRID_CLASS}
      columns={[
        { label: "Client" },
        { label: "Total posts", align: "right" },
        { label: "Posted", align: "right" },
        { label: "Not posted", align: "right" },
      ]}
      emptyMessage="No posts in this period yet."
      isEmpty={clients.length === 0}
      actions={<DashboardCardLink to={POSTS_PATH}>All posts</DashboardCardLink>}
    >
      {clients.map((client, index) => (
        <div
          key={client.name}
          className={cn("grid items-center gap-4 px-4 py-3 sm:px-5", GRID_CLASS)}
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
          <div className={cn(PHONE_CELL_CLASS, "text-right text-sm text-primary")}>
            {client.posted}
          </div>
          <div className={cn(PHONE_CELL_CLASS, "text-right text-sm", client.backlogs > 0 ? "text-attention-text" : "text-muted-foreground")}>
            {client.backlogs}
          </div>
        </div>
      ))}
    </DataTable>
  );
}
