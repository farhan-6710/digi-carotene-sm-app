import { PromisedPostsBar } from "@/components/projects/PromisedPostsBar";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { EmptyCell } from "@/components/shared/EmptyCell";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { PROMISED_POSTS_GRID_CLASS } from "@/constants/projects/promisedPosts";
import { buildProjectDetailPath } from "@/constants/routes/projectsRoutes";
import { cn } from "@/lib/utils";
import { getProgressLabel } from "@/utils/projects/monthProgress";

// One social media project: "8 of 12 done", whether it is behind, and the same per type of post
export function PromisedPostsTableRow({ project, progress }) {
  const { promised, done, expected, behindBy, types } = progress;
  // A closed project is not late with anything
  const isBehind = project.is_active && behindBy > 0;

  return (
    <DataTableRow
      to={buildProjectDetailPath(project.id)}
      className={cn("grid items-center gap-4 px-4 py-3 sm:px-5", PROMISED_POSTS_GRID_CLASS)}
    >
      <div>
        <p className="font-semibold">{project.project_name}</p>
        <p className="text-xs font-normal text-muted-foreground">{project.clients?.client_name}</p>
      </div>
      <div>
        {promised > 0 ? (
          <>
            <p className="mb-2 w-full font-medium tabular-nums">
              {done} of {promised} done
            </p>
            <PromisedPostsBar promised={promised} done={done} expected={expected} />
          </>
        ) : (
          <EmptyCell />
        )}
      </div>
      <div>
        <StatusLabel
          label={project.is_active ? getProgressLabel(progress) : "Inactive"}
          isOn={project.is_active && promised > 0 && !isBehind}
          className={isBehind && "font-semibold text-destructive"}
        />
      </div>
      {types.map((item) => (
        // On a phone three next to each other
        <div
          key={item.type}
          className="text-right text-muted-foreground tabular-nums max-md:flex-[0_0_calc((100%-32px)/3)]!"
        >
          {item.promised > 0 ? `${item.posted} of ${item.promised}` : item.posted || <EmptyCell />}
        </div>
      ))}
    </DataTableRow>
  );
}
