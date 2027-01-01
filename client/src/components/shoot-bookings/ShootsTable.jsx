import { DataTable } from "@/components/shared/DataTable";
import { ShootsTableRow } from "@/components/shoot-bookings/ShootsTableRow";
import { SHOOT_BOOKINGS_TABLE, TEAM_SHOOT_BOOKINGS_TABLE } from "@/constants/shoot-bookings/shootBookings";

// The list of shoots. isTeamView: with the client of each shoot. renderActions: the buttons of one shoot; without it
// there is no column for them. total and footer: for a list that comes page by page, the number of shoots on all pages and
// the page buttons
export function ShootsTable({
  title,
  bookings,
  isLoading,
  emptyPicture,
  emptyMessage,
  isTeamView = false,
  canComplete = false,
  renderActions,
  filters,
  total = bookings.length,
  footer,
}) {
  const table = isTeamView ? TEAM_SHOOT_BOOKINGS_TABLE : SHOOT_BOOKINGS_TABLE;
  const gridClass = renderActions ? table.gridClassWithActions : table.gridClass;

  return (
    <DataTable
      title={title}
      count={isLoading ? undefined : total}
      gridClass={gridClass}
      columns={renderActions ? [...table.columns, { label: "Actions", align: "right" }] : table.columns}
      emptyPicture={emptyPicture}
      emptyMessage={emptyMessage}
      isLoading={isLoading}
      isEmpty={bookings.length === 0}
      toolbar={filters}
      footer={footer}
    >
      {bookings.map((booking) => (
        <ShootsTableRow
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
