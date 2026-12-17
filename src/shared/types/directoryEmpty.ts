/** "Add client" under an empty table. */
export type DirectoryEmptyAction = { label: string; onClick: () => void };

export type DirectoryTableEmptyProps = { message: string; action?: DirectoryEmptyAction };
