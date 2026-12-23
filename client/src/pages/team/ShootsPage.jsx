import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { PageLayout } from "@/components/layout/PageLayout";
import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { ChangeShootStatusDialog } from "@/components/shoot-bookings/ChangeShootStatusDialog";
import { DeleteShootDialog } from "@/components/shoot-bookings/DeleteShootDialog";
import { EditShootFormSheet } from "@/components/shoot-bookings/EditShootFormSheet";
import { ShootBookingActions } from "@/components/shoot-bookings/ShootBookingActions";
import { ShootBookingsTable } from "@/components/shoot-bookings/ShootBookingsTable";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { SHOOT_BOOKING_STATUS_PARAM, SHOOTS_SHOW_OPTIONS } from "@/constants/shoot-bookings/shootBookings";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchShootBookings } from "@/services/shoot-bookings/shootBookingsService";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";
import { matchesTableSearch } from "@/utils/shared/tableSearch";
import { groupShootBookings } from "@/utils/shoot-bookings/shootBookingListUtils";

const SHOW_VALUES = SHOOTS_SHOW_OPTIONS.map((option) => option.value);

// The shoots of every client, for the team
export function ShootsPage() {
  const { role } = usePermissions();
  const canManage = isAdminOrManagerRole(role);

  // What is shown (also in the address), the search, and the shoot of each dialog
  const [show, setShow] = useUrlParam(SHOOT_BOOKING_STATUS_PARAM, "booked", SHOW_VALUES);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingBooking, setEditingBooking] = useState(null);
  const [deletingBooking, setDeletingBooking] = useState(null);
  const [statusChange, setStatusChange] = useState(null);

  // Fetch the shoots
  const bookings = useQuery({ queryKey: QUERY_KEYS.SHOOT_BOOKINGS, queryFn: fetchShootBookings });
  const matches = (bookings.data ?? []).filter((booking) =>
    matchesTableSearch(searchQuery, [booking.client_name, booking.plan_name, booking.notes]),
  );
  const groups = groupShootBookings(matches);
  const choices = SHOOTS_SHOW_OPTIONS.map(({ value, label }) => ({
    id: value,
    label,
    count: bookings.data ? groups[value].length : undefined,
  }));
  const { emptyMessage } = SHOOTS_SHOW_OPTIONS.find((option) => option.value === show);

  return (
    <PageLayout
      heading="Shoots"
      description="Clients book a shoot in their portal. Here you see which come next."
      error={bookings.error?.message}
      onRetry={() => void bookings.refetch()}
      dialog={
        <>
          {editingBooking ? (
            <EditShootFormSheet booking={editingBooking} onClose={() => setEditingBooking(null)} />
          ) : null}
          <DeleteShootDialog booking={deletingBooking} onClose={() => setDeletingBooking(null)} />
          <ChangeShootStatusDialog change={statusChange} onClose={() => setStatusChange(null)} />
        </>
      }
    >
      {bookings.isLoadingError ? null : (
        <>
          <ViewSwitch label="Show" items={choices} value={show} onChange={setShow} />
          {/* Tall enough that a short list does not move the switch on a scrolled page */}
          <TabFadeIn tab={show} className="min-h-dvh">
            <ShootBookingsTable
              title="Shoots"
              bookings={groups[show]}
              isLoading={bookings.isPending}
              emptyPicture={searchQuery.trim() ? "nothing-found" : show === "to-complete" ? "all-caught-up" : "no-shoots"}
              emptyMessage={searchQuery.trim() ? "No shoots match your search." : emptyMessage}
              isTeamView
              canComplete={canManage}
              renderActions={
                canManage
                  ? (booking) => (
                      <ShootBookingActions
                        booking={booking}
                        onEdit={setEditingBooking}
                        onDelete={setDeletingBooking}
                        onStatusChange={setStatusChange}
                      />
                    )
                  : undefined
              }
              filters={
                <TableFilters
                  search={
                    <TableSearchInput
                      value={searchQuery}
                      onChange={setSearchQuery}
                      placeholder="Search shoots"
                      disabled={bookings.isPending}
                    />
                  }
                />
              }
            />
          </TabFadeIn>
        </>
      )}
    </PageLayout>
  );
}
