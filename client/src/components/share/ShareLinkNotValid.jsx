import { DataTableEmpty } from "@/components/shared/DataTableEmpty";

// Shown to a guest whose share link opens nothing
export function ShareLinkNotValid() {
  return (
    <div className="raised-card">
      <DataTableEmpty
        picture="link-not-valid"
        message="This share link is not valid. Ask the person who sent it for a new one."
      />
    </div>
  );
}
