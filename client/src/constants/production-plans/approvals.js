// The three approvals of a content, in the order they are shown. name: the column of the database,
// id: the value in the address (?show=client)
export const APPROVALS = [
  { id: "manager", name: "manager_approval", label: "Manager" },
  { id: "incharge", name: "shoot_incharge_approval", label: "Shoot incharge" },
  { id: "client", name: "client_approval", label: "Client" },
];

export const APPROVAL_STATUS_LABELS = { pending: "Waiting", approved: "Approved", rejected: "Rejected" };

// Only the contents of a plan with this state: ?show=manager, incharge, client, rejected or ready
export const CONTENTS_SHOW_PARAM = "show";
export const CONTENTS_SHOW_VALUES = [...APPROVALS.map(({ id }) => id), "rejected", "ready"];
