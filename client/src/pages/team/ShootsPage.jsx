import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";

import { PageLayout } from "@/components/layout/PageLayout";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { ServerTablePagination } from "@/components/shared/ServerTablePagination";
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
import { useDebouncedValue } from "@/hooks/shared/useDebouncedValue";
import { usePermission } from "@/hooks/shared/usePermission";
import { useServerPage } from "@/hooks/shared/useServerPage";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchTeamShoots } from "@/services/shoot-bookings/shootBookingsService";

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

  // Fetch one page of the shoots
  const search = useDebouncedValue(searchQuery.trim());
  const { page, setPage } = useServerPage(`${show} ${search}`);
  const bookings = useQuery({
    queryKey: QUERY_KEYS.TEAM_SHOOTS({ show, search }, page),
    queryFn: () => fetchTeamShoots({ show, search, page }),
    // The numbers and the page buttons stay in place while another page loads
    placeholderData: keepPreviousData,
  });
  const choices = SHOOTS_SHOW_OPTIONS.map(({ value, label }) => ({
    id: value,
    label,
    count: bookings.data?.counts[value],
  }));

  // What the table says when it has no rows
  const isSearching = search !== "";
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
  const searchInput = (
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
            bookings={bookings.data?.rows ?? []}
            total={bookings.data?.total}
            isLoading={bookings.isPending || bookings.isPlaceholderData}
            emptyPicture={isSearching ? "nothing-found" : emptyPicture}
            emptyMessage={isSearching ? "No shoots match your search." : emptyMessage}
            isTeamView
            canComplete={canUpdate}
            renderActions={canUpdate || canDelete ? renderActions : undefined}
            filters={<TableFilters search={searchInput} />}
            footer={
              bookings.data?.page_count > 1 ? <ServerTablePagination list={bookings.data} onPageChange={setPage} /> : undefined
            }
          />
        </FadeInOnChange>
      )}
    </PageLayout>
  );
}
