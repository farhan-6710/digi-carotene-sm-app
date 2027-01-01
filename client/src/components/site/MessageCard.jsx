import { Illustration } from "@/components/shared/Illustration";

// A card with a picture, a title, a text and buttons below each other, in place of a page that cannot be shown.
// picture: a file in public/illustrations. role: "alert" when something went wrong
export function MessageCard({ picture, title, text, role, children }) {
  return (
    <div role={role} className="card-surface p-6 text-center">
      <Illustration name={picture} />
      <h1 className="mt-3 page-title">{title}</h1>
      <p className="mt-3 text-pretty text-muted-foreground">{text}</p>
      {children ? <div className="mt-6 flex flex-col gap-3">{children}</div> : null}
    </div>
  );
}
