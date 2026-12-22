import { ShootBookingStatusFilter } from "@/features/shoot-bookings/components/ShootBookingStatusFilter";
import { ShootBookingsTable } from "@/features/shoot-bookings/components/ShootBookingsTable";
import { ShootDeleteConfirmModal } from "@/features/shoot-bookings/components/ShootDeleteConfirmModal";
import { ShootEditDialog } from "@/features/shoot-bookings/components/ShootEditDialog";
import { ShootStatusConfirmModal } from "@/features/shoot-bookings/components/ShootStatusConfirmModal";
import { useShootBookingFilters } from "@/features/shoot-bookings/hooks/useShootBookingFilters";
import { useShootBookingsQuery } from "@/features/shoot-bookings/hooks/useShootBookingsQuery";
import { useShootDelete } from "@/features/shoot-bookings/hooks/useShootDelete";
import { useShootEdit } from "@/features/shoot-bookings/hooks/useShootEdit";
import { useShootStatusChange } from "@/features/shoot-bookings/hooks/useShootStatusChange";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { ListingSearchInput } from "@/shared/components/ListingSearchInput";
import { PageShell } from "@/shared/components/PageShell";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { isAdminOrManagerRole } from "@/shared/utils/rbac";

export function ShootBookingsPage() {
  const { role } = usePermissions();
  const canManage = isAdminOrManagerRole(role);
  const { bookings, isLoading, error, reload } = useShootBookingsQuery();
  const filters = useShootBookingFilters(bookings);
  const statusChange = useShootStatusChange(reload);
  const edit = useShootEdit(reload);
  const deletion = useShootDelete(reload);

  return (
    <PageShell
      heading="Shoot Bookings"
      description="Shoot slots booked by clients from their portal. Admins and managers can edit, complete, cancel or delete them."
      error={error && !isLoading ? error : null}
      dialog={
        <>
          <ShootEditDialog
            booking={edit.booking}
            canEditTime={edit.canEditTime}
            onOpenChange={edit.onOpenChange}
            values={edit.values}
            onFieldChange={edit.onFieldChange}
            startOptions={edit.startOptions}
            endOptions={edit.endOptions}
            busy={edit.busy}
            isLoadingSlots={edit.isLoadingSlots}
            slotsError={edit.slotsError}
            isSaving={edit.isSaving}
            onConfirm={() => void edit.confirm()}
          />
          <ShootDeleteConfirmModal
            booking={deletion.booking}
            onOpenChange={(open) => !open && deletion.setBooking(null)}
            isDeleting={deletion.isDeleting}
            onConfirm={deletion.confirm}
          />
          <ShootStatusConfirmModal
            pending={statusChange.pending}
            onOpenChange={(open) => !open && statusChange.setPending(null)}
            isSaving={statusChange.isSaving}
            onConfirm={statusChange.confirm}
          />
        </>
      }
    >
      {error && bookings.length === 0 ? null : (
        <ShootBookingsTable
          title="All shoots"
          description="Upcoming shoots first, soonest at the top."
          bookings={filters.filtered}
          isLoading={isLoading}
          emptyMessage={bookings.length ? "No shoots match these filters." : "No shoots booked yet."}
          showClient
          canComplete={canManage}
          canCancel={canManage}
          onEdit={canManage ? edit.openEdit : undefined}
          onDelete={canManage ? deletion.setBooking : undefined}
          onStatusChange={statusChange.setPending}
          filters={
            <ListingFiltersChrome
              title="Shoot filters"
              activeCount={filters.status === "all" ? 0 : 1}
              search={
                <ListingSearchInput
                  value={filters.searchQuery}
                  onChange={filters.setSearchQuery}
                  placeholder="Search client, plan or notes"
                  disabled={isLoading}
                />
              }
            >
              <ShootBookingStatusFilter
                value={filters.status}
                onChange={filters.setStatus}
                disabled={isLoading}
              />
            </ListingFiltersChrome>
          }
        />
      )}
    </PageShell>
  );
}
