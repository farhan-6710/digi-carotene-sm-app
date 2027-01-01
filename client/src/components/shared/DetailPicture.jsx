// The picture left of the title of a record, such as a camera for a production plan. A person or client has a PersonAvatar
export function DetailPicture({ icon: Icon }) {
  return (
    <span className="flex size-13 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
      <Icon className="size-5" aria-hidden="true" />
    </span>
  );
}
