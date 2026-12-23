import { PageLayout } from "@/components/layout/PageLayout";
import { TasksTabs } from "@/components/tasks/TasksTabs";
import { TodoList } from "@/components/todos/TodoList";

// The private to-dos of the signed-in member
export function TodosPage() {
  return (
    <PageLayout
      heading="Tasks"
      description="Your private to-dos. Nobody else sees them."
      tabs={<TasksTabs activeId="todos" />}
    >
      <TodoList />
    </PageLayout>
  );
}
