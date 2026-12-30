import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";

import { PageLayout } from "@/components/layout/PageLayout";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { ChangeShootStatusDialog } from "@/components/shoot-bookings/ChangeShootStatusDialog";
import { DeleteShootDialog } from "@/components/shoot-bookings/DeleteShootDialog";
import { EditShootFormSheet } from "@/components/shoot-bookings/EditShootFormSheet";
import { ShootActions } from "@/components/shoot-bookings/ShootActions";
import { ShootsTable } from "@/components/shoot-bookings/ShootsTable";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { SHOOT_BOOKING_STATUS_PARAM, SHOOTS_SHOW_OPTIONS } from "@/constants/shoot-bookings/shootBookings";
import { usePermission } from "@/hooks/shared/usePermission";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchShootBookings } from "@/services/shoot-bookings/shootBookingsService";
import { matchesTableSearch } from "@/utils/shared/tableSearch";
import { groupShootBookings } from "@/utils/shoot-bookings/shootBookingList";

const SHOW_VALUES = SHOOTS_SHOW_OPTIONS.map((option) => option.value);

// The shoots of every client, for the team
export function ShootsPage() {
  const { can } = usePermission();
  const canUpdate = can("shoots.update");
  const canDelete = can("shoots.delete");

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

  // What the table says when it has no rows
  const isSearching = searchQuery.trim() !== "";
  const emptyMessage = SHOOTS_SHOW_OPTIONS.find((option) => option.value === show).emptyMessage;
  const emptyPicture = show === "to-complete" ? "all-caught-up" : "no-shoots";

  const renderActions = (booking) => (
    <ShootActions
      booking={booking}
      canUpdate={canUpdate}
      canDelete={canDelete}
      onEdit={setEditingBooking}
      onDelete={setDeletingBooking}
      onStatusChange={setStatusChange}
    />
  );
  const search = (
    <TableSearchInput
      value={searchQuery}
      onChange={setSearchQuery}
      placeholder="Search shoots"
      disabled={bookings.isPending}
    />
  );

  return (
    <PageLayout
      heading="Shoots"
      description="See which shoots come next. Your clients book them in their portal."
      error={bookings.error?.message}
      onRetry={() => void bookings.refetch()}
      dialog={
        <>
          <AnimatePresence>
            {editingBooking ? (
              <EditShootFormSheet booking={editingBooking} onClose={() => setEditingBooking(null)} />
            ) : null}
          </AnimatePresence>
          <DeleteShootDialog booking={deletingBooking} onClose={() => setDeletingBooking(null)} />
          <ChangeShootStatusDialog change={statusChange} onClose={() => setStatusChange(null)} />
        </>
      }
      controls={bookings.isLoadingError ? null : <ViewSwitch label="Show" items={choices} value={show} onChange={setShow} />}
    >
      {bookings.isLoadingError ? null : (
        <FadeInOnChange tab={show}>
          <ShootsTable
            title="Shoots"
            bookings={groups[show]}
            isLoading={bookings.isPending}
            emptyPicture={isSearching ? "nothing-found" : emptyPicture}
            emptyMessage={isSearching ? "No shoots match your search." : emptyMessage}
            isTeamView
            canComplete={canUpdate}
            renderActions={canUpdate || canDelete ? renderActions : undefined}
            filters={<TableFilters search={search} />}
          />
        </FadeInOnChange>
      )}
    </PageLayout>
  );
}
