// The three approvals of a content, in the order they are shown. name: the column of the database,
// id: the value in the address (?show=client)
export const APPROVALS = [
  { id: "manager", name: "manager_approval", label: "Manager" },
  { id: "incharge", name: "shoot_incharge_approval", label: "Shoot incharge" },
  { id: "client", name: "client_approval", label: "Client" },
];

export const APPROVAL_STATUS_LABELS = { pending: "Waiting", approved: "Approved", rejected: "Rejected" };

// The same answers in the words of a client
export const CLIENT_APPROVAL_STATUS_LABELS = { ...APPROVAL_STATUS_LABELS, rejected: "Change requested" };

// Only the contents of a plan with this state: ?show=manager, incharge, client, rejected or ready.
// A client has two more: changes (they asked for one) and team (they approved, the team did not yet)
export const CONTENTS_SHOW_PARAM = "show";
export const CONTENTS_SHOW_VALUES = [...APPROVALS.map(({ id }) => id), "rejected", "ready", "changes", "team"];
