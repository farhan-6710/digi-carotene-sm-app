import { EmptyCell } from "@/components/shared/EmptyCell";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatDate } from "@/utils/shared/formatDate";

// One organisation in the list of the owner of the app, with the button to pause or open it. The own one has none
export function OrganisationsTableRow({ organisation, gridClass, isOwn, onChangeStatus }) {
  const { organisation_name: name, is_active: isActive } = organisation;

  return (
    <div className={cn("grid items-center gap-4 px-4 py-3 sm:px-5", gridClass)}>
      <div className="font-semibold wrap-anywhere">{name}</div>
      <div className="wrap-anywhere">{organisation.email ?? <EmptyCell />}</div>
      <div>{formatDate(organisation.created_at)}</div>
      <div>{organisation.member_count}</div>
      <div>{organisation.client_count}</div>
      <div>
        <StatusLabel label={isActive ? "Active" : "Paused"} isOn={isActive} />
      </div>
      <div className="flex justify-end">
        {isOwn ? (
          <span className="text-xs text-muted-foreground">Yours</span>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={`${isActive ? "Pause" : "Open"} ${name}`}
            onClick={onChangeStatus}
          >
            {isActive ? "Pause" : "Open"}
          </Button>
        )}
      </div>
    </div>
  );
}
