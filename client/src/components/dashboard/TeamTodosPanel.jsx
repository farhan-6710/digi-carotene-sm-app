import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { TeamTodosPanelHeader } from "@/components/dashboard/TeamTodosPanelHeader";
import { TeamTodoList } from "@/components/dashboard/TeamTodoList";
import { TeamTodosCompletedSection } from "@/components/dashboard/TeamTodosCompletedSection";
import { TeamTodoDialog } from "@/components/dashboard/TeamTodoDialog";
import { teamTodosCardConfig } from "@/constants/dashboard/teamTodosDirectory";
import { useTeamTodosPanel } from "@/hooks/dashboard/useTeamTodosPanel";
import { cn } from "@/lib/utils";

/** Shared to-do list + add/edit/delete — used on dashboard and header Sheet. */
export function TeamTodosPanel({
  listClassName,
  hideHeading = false,
}) {
  const {
    teamMemberId,
    isLoading,
    dialog,
    searchQuery,
    setSearchQuery,
    openTodos,
    completedTodos,
    hasAny,
    showCompleted,
    toggleCompleted,
  } = useTeamTodosPanel();

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col">
        <TeamTodosPanelHeader
          hideHeading={hideHeading}
          canAdd={Boolean(teamMemberId) && !dialog.isSaving}
          onAdd={dialog.openAddDialog}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          isLoading={isLoading}
        />

        {isLoading ? (
          <RowsSkeleton rows={4} />
        ) : !hasAny ? (
          <p className="mt-4 py-6 text-center text-sm text-muted-foreground">
            {searchQuery.trim()
              ? teamTodosCardConfig.searchEmptyMessage
              : teamTodosCardConfig.emptyMessage}
          </p>
        ) : (
          <div
            className={cn(
              "mt-3 overflow-y-auto pr-1",
              listClassName,
            )}
          >
            {openTodos.length > 0 ? (
              <TeamTodoList
                todos={openTodos}
                isSaving={dialog.isSaving}
                onEdit={dialog.openEditDialog}
                onDelete={dialog.removeTodo}
              />
            ) : (
              <p className="px-1 py-4 text-center text-sm text-muted-foreground">
                {teamTodosCardConfig.openEmptyWithCompletedMessage}
              </p>
            )}

            {completedTodos.length > 0 ? (
              <TeamTodosCompletedSection
                todos={completedTodos}
                isSaving={dialog.isSaving}
                onEdit={dialog.openEditDialog}
                onDelete={dialog.removeTodo}
                open={showCompleted}
                onToggle={toggleCompleted}
                withDivider={openTodos.length > 0}
              />
            ) : null}
          </div>
        )}
      </div>

      <TeamTodoDialog
        open={dialog.open}
        onOpenChange={dialog.onOpenChange}
        isEditing={dialog.isEditing}
        isSaving={dialog.isSaving}
        values={dialog.values}
        onFieldChange={dialog.onFieldChange}
        onSave={() => void dialog.onSave()}
        onDelete={dialog.onDelete}
      />
    </>
  );
}
