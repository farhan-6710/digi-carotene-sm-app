// What has to happen next with a post, by its status. status and label: the step of the main button
export const POST_NEXT_STEPS = {
  editing: { text: "Make the post, then send it for approval.", status: "sent_for_approval", label: "Send for approval" },
  sent_for_approval: { text: "Check the post, then approve it.", status: "approved", label: "Approve" },
  changes_suggested: { text: "Make the changes, then send it again.", status: "sent_for_approval", label: "Send again" },
  approved: { text: "Schedule it for the planned day.", status: "scheduled", label: "Mark as scheduled" },
  scheduled: { text: "Once it is out, mark it as posted.", status: "posted", label: "Mark as posted" },
  posted: { text: "It is out. Nothing left to do." },
};
