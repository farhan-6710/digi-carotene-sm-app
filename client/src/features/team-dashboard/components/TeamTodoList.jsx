import { TeamMyTodoItem } from "@/features/team-dashboard/components/TeamMyTodoItem";

export function TeamTodoList({ todos, isSaving, onEdit, onDelete }) {
  return (
    <div className="divide-y divide-border">
      {todos.map((todo) => (
        <TeamMyTodoItem key={todo.id} todo={todo} isSaving={isSaving} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </div>
  );
}
