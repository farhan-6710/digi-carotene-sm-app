// The picture left of the title of a record, such as a camera for a production plan. A person or client has a PersonAvatar
export function RecordPicture({ icon: Icon }) {
  return (
    <span className="flex size-13 shrink-0 items-center justify-center rounded-xl border bg-card text-primary">
      <Icon className="size-6" aria-hidden="true" />
    </span>
  );
}
