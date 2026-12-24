import { PersonAvatar } from "@/components/shared/PersonAvatar";

// A person with a small picture in front of the name
export function PersonName({ name, src }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <PersonAvatar name={name} src={src} className="size-6 text-[0.625rem]" />
      <span className="min-w-0 wrap-anywhere">{name}</span>
    </span>
  );
}
