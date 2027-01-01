import { FadeIn } from "@/components/shared/FadeIn";
import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { useSignedInPerson } from "@/hooks/layout/useSignedInPerson";

// The signed-in person: picture, name and role or client. about: one sentence on what they can do. children: a button
export function AccountPersonCard({ about, children }) {
  const { name, role, picture } = useSignedInPerson();

  return (
    <FadeIn as="section" className="flex flex-wrap items-center gap-4 card-surface px-4 py-5 sm:px-5">
      <PersonAvatar name={name} src={picture} className="size-14 text-xl" />
      <div className="min-w-0 flex-1 basis-52">
        <h2 className="section-title wrap-anywhere">{name}</h2>
        <p className="wrap-anywhere">{role}</p>
        {about ? <p className="mt-1 text-muted-foreground">{about}</p> : null}
      </div>
      {children}
    </FadeIn>
  );
}
