export type UseFormDialogStateOptions<TValues> = {
  emptyValues: () => TValues;
  reload: () => Promise<void>;
  setError: (message: string | null) => void;
  /** Fallback when save throws a non-Error. */
  saveErrorMessage?: string;
  /** Fallback when delete throws a non-Error. */
  deleteErrorMessage?: string;
  /** Extra state to clear when the dialog closes or opens for "add". */
  onReset?: () => void;
};

export type AsyncActionOptions = {
  /** Shown when the task throws something that is not an Error. */
  errorMessage: string;
  /** Errors matching this are rethrown to the caller instead of shown. */
  rethrow?: (err: unknown) => boolean;
};

/** What a finished action shows: plain text is a success toast. */
export type ActionToast = string | { type: "success" | "info"; message: string };
