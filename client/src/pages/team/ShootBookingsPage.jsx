import { ShootBookingStatusFilter } from "@/components/shoot-bookings/ShootBookingStatusFilter";
import { ShootBookingsTable } from "@/components/shoot-bookings/ShootBookingsTable";
import { ShootDeleteConfirmModal } from "@/components/shoot-bookings/ShootDeleteConfirmModal";
import { ShootEditDialog } from "@/components/shoot-bookings/ShootEditDialog";
import { ShootStatusConfirmModal } from "@/components/shoot-bookings/ShootStatusConfirmModal";
import { useShootBookingFilters } from "@/hooks/shoot-bookings/useShootBookingFilters";
import { useShootBookingsQuery } from "@/hooks/shoot-bookings/useShootBookingsQuery";
import { useShootDelete } from "@/hooks/shoot-bookings/useShootDelete";
import { useShootEdit } from "@/hooks/shoot-bookings/useShootEdit";
import { useShootStatusChange } from "@/hooks/shoot-bookings/useShootStatusChange";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { PageLayout } from "@/components/layout/PageLayout";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";

export function ShootBookingsPage() {
  const { role } = usePermissions();
  const canManage = isAdminOrManagerRole(role);
  const { bookings, isLoading, error, reload } = useShootBookingsQuery();
  const filters = useShootBookingFilters(bookings);
  const statusChange = useShootStatusChange(reload);
  const edit = useShootEdit(reload);
  const deletion = useShootDelete(reload);

  return (
    <PageLayout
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
            <TableFilters
              title="Shoot filters"
              activeCount={filters.status === "all" ? 0 : 1}
              search={
                <TableSearchInput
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
            </TableFilters>
          }
        />
      )}
    </PageLayout>
  );
}
