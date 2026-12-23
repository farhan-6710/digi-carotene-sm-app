import { DataTable } from "@/components/shared/DataTable";
import { ShootBookingsTableRow } from "@/components/shoot-bookings/ShootBookingsTableRow";
import { SHOOT_BOOKINGS_TABLE, TEAM_SHOOT_BOOKINGS_TABLE } from "@/constants/shoot-bookings/shootBookings";

// The list of shoots. isTeamView: with the client of each shoot. renderActions: the buttons of one shoot; without it
// there is no column for them
export function ShootBookingsTable({
  title,
  bookings,
  isLoading,
  emptyPicture,
  emptyMessage,
  isTeamView = false,
  canComplete = false,
  renderActions,
  filters,
}) {
  const table = isTeamView ? TEAM_SHOOT_BOOKINGS_TABLE : SHOOT_BOOKINGS_TABLE;
  const gridClass = renderActions ? table.gridClassWithActions : table.gridClass;

  return (
    <DataTable
      title={title}
      count={isLoading ? undefined : bookings.length}
      gridClass={gridClass}
      columns={renderActions ? [...table.columns, { label: "Actions", align: "right" }] : table.columns}
      emptyPicture={emptyPicture}
      emptyMessage={emptyMessage}
      isLoading={isLoading}
      isEmpty={bookings.length === 0}
      actions={filters}
    >
      {bookings.map((booking) => (
        <ShootBookingsTableRow
          key={booking.id}
          booking={booking}
          gridClass={gridClass}
          isTeamView={isTeamView}
          canComplete={canComplete}
          actions={renderActions?.(booking)}
        />
      ))}
    </DataTable>
  );
}
