import { useState } from "react";
import { ListTodo } from "lucide-react";

import { CrmActivitiesSheetList } from "@/components/crm/CrmActivitiesSheetList";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { TasksSheetList } from "@/components/tasks/TasksSheetList";
import { TodoList } from "@/components/todos/TodoList";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { WORK_TABS } from "@/constants/layout/workTabs";
import { usePermissions } from "@/hooks/shared/usePermissions";

// The header button that opens the Work panel: to-dos, tasks and, with CRM access, lead activities
export function WorkHeaderButton() {
  const { can } = usePermissions();
  const [isOpen, setIsOpen] = useState(false);
  const [tabId, setTabId] = useState("todos");

  const tabs = WORK_TABS.filter((tab) => tab.id !== "activities" || can("crm.read"));
  const activeTab = tabs.find((tab) => tab.id === tabId) ?? tabs[0];
  const close = () => setIsOpen(false);

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        className="relative size-9 rounded-xl border border-border p-0"
        aria-label={isOpen ? "Close work panel" : "Open work panel"}
        aria-pressed={isOpen}
        onClick={() => setIsOpen(true)}
      >
        <ListTodo className="size-4" aria-hidden="true" />
      </Button>

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
          <SheetHeader className="border-b border-border pr-12">
            <SheetTitle>Work</SheetTitle>
            <SheetDescription>{activeTab.description}</SheetDescription>
          </SheetHeader>
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-4 pt-3 pb-4">
            <SegmentedControl label="Work" items={tabs} value={activeTab.id} onChange={setTabId} size="sm" />
            <div className="mt-3 flex min-h-0 flex-1 flex-col overflow-hidden">
              {activeTab.id === "todos" ? (
                <TodoList hideHeading listClassName="max-h-[min(62vh,calc(100vh-16rem))]" />
              ) : null}
              {activeTab.id === "tasks" ? <TasksSheetList onNavigate={close} /> : null}
              {activeTab.id === "activities" ? <CrmActivitiesSheetList onNavigate={close} /> : null}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
