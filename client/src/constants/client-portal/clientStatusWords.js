// The status of a post in the words of a client. A post never waits for them: the team checks it
export const CLIENT_POST_STATUS_LABELS = {
  editing: "Being made",
  sent_for_approval: "Team check",
  changes_suggested: "Being changed",
  approved: "Ready",
  scheduled: "Scheduled",
  posted: "Posted",
};

// The status of a task in the words of a client
export const CLIENT_TASK_STATUS_LABELS = {
  todo: "Not started",
  in_progress: "In progress",
  in_review: "Team check",
  waiting_on_client: "Waiting for you",
  blocked: "On hold",
  done: "Done",
  cancelled: "Cancelled",
};
