import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

// The second question before deleting: these team members still have work. members: who still has work
export function EndWorkDialog({ members, open, onOpenChange, isDeleting, onConfirm }) {
  const names = new Intl.ListFormat("en").format(members.map((member) => member.member_name));
  const isOne = members.length === 1;

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="End their work and delete?"
      description={`${names} still ${isOne ? "has" : "have"} work. If you go on:`}
      confirmLabel="End work and delete"
      confirmVariant="destructive"
      loading={isDeleting}
      onConfirm={onConfirm}
    >
      <ul className="list-disc space-y-1.5 pl-5">
        <li>The projects they manage are closed and go to an admin.</li>
        <li>Their open tasks are marked as done.</li>
        <li>Their production plans and leads go to an admin.</li>
        <li>Their comments and chat messages are deleted.</li>
      </ul>
      <p>To choose who takes over, press Cancel and give their work to someone else first.</p>
    </ConfirmDialog>
  );
}
