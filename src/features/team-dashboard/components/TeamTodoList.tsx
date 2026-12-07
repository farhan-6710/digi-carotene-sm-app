import { TeamMyTodoItem } from "@/features/team-dashboard/components/TeamMyTodoItem";
import type { TeamTodoListProps } from "@/features/team-dashboard/types/teamTodoForm";

export function TeamTodoList({ todos, isSaving, onEdit, onDelete }: TeamTodoListProps) {
  return (
    <div className="divide-y divide-border">
      {todos.map((todo) => (
        <TeamMyTodoItem key={todo.id} todo={todo} isSaving={isSaving} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </div>
  );
}
