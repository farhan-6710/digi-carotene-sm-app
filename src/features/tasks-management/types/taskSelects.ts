export type UseTaskPeopleOptionsInput = {
  allowedMemberIds: string[] | null;
  allowedClientId?: string | null;
  allowedClientIds?: string[];
  value: string[];
  preload: boolean;
};

export type TaskAssigneePickerProps = {
  value: string;
  onChange: (encodedValue: string) => void;
  /** Project/task roster. Null when none selected. */
  allowedMemberIds: string[] | null;
  /** Single client (project). Prefer `allowedClientIds` when several. */
  allowedClientId?: string | null;
  /** Extra client ids (e.g. parent-task assignee + dependency). */
  allowedClientIds?: string[];
  disabled?: boolean;
  preload?: boolean;
};

export type TaskAssigneesSelectProps = {
  value: string[];
  onChange: (keys: string[]) => void;
  allowedMemberIds: string[] | null;
  allowedClientId?: string | null;
  allowedClientIds?: string[];
  excludeKeys?: string[];
  disabled?: boolean;
  preload?: boolean;
};

export type TaskDependenciesSelectProps = {
  /** Encoded keys: `team:<id>` and/or `client:<id>`. */
  value: string[];
  onChange: (keys: string[]) => void;
  /** Project roster. Null when no project is selected. */
  allowedMemberIds: string[] | null;
  allowedClientId: string | null;
  /** Encoded assignee key to hide from the list. */
  excludeKeys?: string[];
  disabled?: boolean;
  preload?: boolean;
};

export type TaskProjectSelectProps = {
  /** Encoded `sm:<id>`, `dev:<id>`, or `other:<id>` key. */
  value: string;
  onChange: (next: { projectKey: string; clientId: string | null }) => void;
  disabled?: boolean;
  preload?: boolean;
};

/** The fields a task project picker needs from any project kind. */
export type TaskPickableProject = {
  id: string;
  project_name: string;
  is_active: boolean;
  client_id: string | null;
  clients?: { id: string; client_name: string } | null;
};

export type TaskProjectOption = {
  value: string;
  label: string;
  group: string;
  clientId: string | null;
};
