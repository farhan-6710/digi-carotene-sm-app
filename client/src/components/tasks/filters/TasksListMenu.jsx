import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Bookmark, BookmarkPlus, Columns3, Ellipsis } from "lucide-react";
import { useSearchParams } from "react-router";

import { SaveTaskViewDialog } from "@/components/tasks/saved-views/SaveTaskViewDialog";
import { TaskColumnsSheet } from "@/components/tasks/filters/TaskColumnsSheet";
import { TaskSavedViewsSheet } from "@/components/tasks/saved-views/TaskSavedViewsSheet";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toViewQuery } from "@/utils/tasks/taskViewQuery";

// "More" above the tasks: the saved views and the columns. page: "my" or "all". isBoard: a board has no columns to choose
export function TasksListMenu({ page, layout, isBoard }) {
  const [searchParams] = useSearchParams();
  // What is open: "views", "saveView", "columns" or null
  const [openPart, setOpenPart] = useState(null);
  const close = () => setOpenPart(null);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="sm" aria-label="More">
            <Ellipsis aria-hidden="true" />
            <span className="hidden sm:inline">More</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuItem onSelect={() => setOpenPart("views")}>
            <Bookmark aria-hidden="true" /> Saved views
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setOpenPart("saveView")}>
            <BookmarkPlus aria-hidden="true" /> Save this view
          </DropdownMenuItem>
          {isBoard ? null : (
            // A phone shows cards, which have no columns
            <DropdownMenuItem className="hidden md:flex" onSelect={() => setOpenPart("columns")}>
              <Columns3 aria-hidden="true" /> Choose columns
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <AnimatePresence>
        {openPart === "views" ? <TaskSavedViewsSheet page={page} onClose={close} /> : null}
      </AnimatePresence>
      <SaveTaskViewDialog query={toViewQuery(searchParams, page)} open={openPart === "saveView"} onOpenChange={close} />
      <AnimatePresence>
        {openPart === "columns" ? (
          <TaskColumnsSheet columnIds={layout.columnIds} onChange={layout.setColumnIds} onClose={close} />
        ) : null}
      </AnimatePresence>
    </>
  );
}
