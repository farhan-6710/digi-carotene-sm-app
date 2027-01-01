import { CardLink } from "@/components/shared/CardLink";
import { DataTable } from "@/components/shared/DataTable";
import { DataTableRow } from "@/components/shared/DataTableRow";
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
      actions={<CardLink to={POSTS_PATH}>All posts</CardLink>}
    >
      {clients.map((client, index) => (
        <DataTableRow
          key={client.name}
          className={GRID_CLASS}
        >
          <div className="flex items-center gap-2 font-semibold max-md:flex-nowrap! max-md:basis-full!">
            <span
              className="w-5 shrink-0 text-xs font-normal text-muted-foreground tabular-nums"
            >
              {index + 1}
            </span>
            {client.name}
          </div>
          <div
            className={cn(PHONE_CELL_CLASS, "text-right font-semibold tabular-nums")}
          >
            {client.posts}
          </div>
          <div className={cn(PHONE_CELL_CLASS, "text-right tabular-nums")}>
            {client.posted}
          </div>
          <div className={cn(PHONE_CELL_CLASS, "text-right tabular-nums", client.backlogs > 0 ? "text-warning" : "text-muted-foreground")}>
            {client.backlogs}
          </div>
        </DataTableRow>
      ))}
    </DataTable>
  );
}
