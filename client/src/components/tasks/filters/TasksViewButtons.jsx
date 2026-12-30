import { Columns3, List } from "lucide-react";

import { ViewSwitch } from "@/components/shared/ViewSwitch";

const LAYOUTS = [
  { id: "list", label: <span className="sr-only sm:not-sr-only">List</span>, icon: List },
  { id: "board", label: <span className="sr-only sm:not-sr-only">Board</span>, icon: Columns3 },
];

// The buttons above the tasks: List or Board, the quick views, and on My tasks whose tasks to see. List or Board stands
// first, so it stays in its place when the buttons after it change. On a phone and tablet they are in the second row
export function TasksViewButtons({ list, quickViews, personPicker }) {
  return (
    <div className="flex flex-wrap items-start gap-2 max-lg:gap-y-3">
      <ViewSwitch label="Layout" items={LAYOUTS} value={list.view} onChange={list.setView} />
      <div className="order-last w-full min-w-0 lg:order-none lg:w-auto lg:flex-1">
        <ViewSwitch label="Quick views" items={quickViews.items} value={quickViews.value} onChange={quickViews.onChange} />
      </div>
      {personPicker ? <div className="ml-auto max-w-full max-md:*:max-w-full max-md:*:text-sm">{personPicker}</div> : null}
    </div>
  );
}
