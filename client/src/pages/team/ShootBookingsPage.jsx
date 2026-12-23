import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { PageLayout } from "@/components/layout/PageLayout";
import { ChangeShootStatusDialog } from "@/components/shoot-bookings/ChangeShootStatusDialog";
import { DeleteShootDialog } from "@/components/shoot-bookings/DeleteShootDialog";
import { EditShootDialog } from "@/components/shoot-bookings/EditShootDialog";
import { ShootBookingsFilters } from "@/components/shoot-bookings/ShootBookingsFilters";
import { ShootBookingsTable } from "@/components/shoot-bookings/ShootBookingsTable";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { useShootBookingFilters } from "@/hooks/shoot-bookings/useShootBookingFilters";
import { fetchShootBookings } from "@/services/shoot-bookings/shootBookingsService";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";

// The shoots of every client, for the team
export function ShootBookingsPage() {
  const { role } = usePermissions();
  const canManage = isAdminOrManagerRole(role);

  // The dialogs
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState(null);
  const [deletingBooking, setDeletingBooking] = useState(null);
  const [statusChange, setStatusChange] = useState(null);

  // Fetch the shoots
  const bookings = useQuery({ queryKey: QUERY_KEYS.SHOOT_BOOKINGS, queryFn: fetchShootBookings });
  const filters = useShootBookingFilters(bookings.data ?? []);

  const openEdit = (booking) => {
    setEditingBooking(booking);
    setIsEditOpen(true);
  };

  return (
    <PageLayout
      heading="Shoot Bookings"
      description="Shoot slots booked by clients from their portal. Admins and managers can edit, complete, cancel or delete them."
      error={bookings.error?.message}
      onRetry={() => void bookings.refetch()}
      dialog={
        <>
          <EditShootDialog booking={editingBooking} open={isEditOpen} onOpenChange={setIsEditOpen} />
          <DeleteShootDialog booking={deletingBooking} onClose={() => setDeletingBooking(null)} />
          <ChangeShootStatusDialog change={statusChange} onClose={() => setStatusChange(null)} />
        </>
      }
    >
      {bookings.isLoadingError ? null : (
        <ShootBookingsTable
          title="All shoots"
          description="Upcoming shoots first, soonest at the top."
          bookings={filters.filtered}
          isLoading={bookings.isPending}
          emptyMessage={bookings.data?.length ? "No shoots match these filters." : "No shoots booked yet."}
          showClient
          canComplete={canManage}
          canCancel={canManage}
          onEdit={canManage ? openEdit : undefined}
          onDelete={canManage ? setDeletingBooking : undefined}
          onStatusChange={setStatusChange}
          filters={
            <ShootBookingsFilters
              filters={filters}
              searchPlaceholder="Search client, plan or notes"
              isLoading={bookings.isPending}
            />
          }
        />
      )}
    </PageLayout>
  );
}
