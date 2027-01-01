import { useState } from "react";
import { Plus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { TasksTabs } from "@/components/tasks/TasksTabs";
import { TodoFormSheet } from "@/components/todos/TodoFormSheet";
import { TodoList } from "@/components/todos/TodoList";
import { TodosQuickAddBar } from "@/components/todos/TodosQuickAddBar";
import { Button } from "@/components/ui/button";

// The private to-dos of the signed-in member
export function TodosPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <PageLayout
      heading="Tasks"
      description="Your private to-dos. Nobody else sees them."
      tabs={<TasksTabs activeId="todos" />}
      actions={
        <>
          <TodosQuickAddBar />
          <Button variant="primary" onClick={() => setIsFormOpen(true)}>
            <Plus aria-hidden="true" /> Add to-do
          </Button>
        </>
      }
      dialog={isFormOpen ? <TodoFormSheet todo={null} onClose={() => setIsFormOpen(false)} /> : null}
    >
      <TodoList />
    </PageLayout>
  );
}
