// Task tables added by the task rebuild (see ../db.ts).

export const TASK_TABLES = {
  TASK_DEPENDENCIES: {
    TABLE: "task_dependencies",
    ADD_RPC: "task_add_dependency",
    /** The other task of a link: `depends_on_id` for "blocked by", `task_id` for "blocking". */
    BLOCKED_BY: "id, other:tasks!task_dependencies_depends_on_id_fkey(id, key, title, status, deleted_at)",
    BLOCKING: "id, other:tasks!task_dependencies_task_id_fkey(id, key, title, status, deleted_at)",
    BLOCKERS_OF_MANY: "task_id, other:tasks!task_dependencies_depends_on_id_fkey(id, key, title, status, deleted_at)",
  },
} as const;
