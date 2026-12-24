// Texts, column widths and columns of the clients with the most posts
export const POSTS_TOP_CLIENTS_TABLE = {
  title: "Clients With Most Posts",
  description: "Top clients by post volume for the selected period.",
  emptyMessage: "No posts in this period yet.",
  gridClass: "grid-cols-[minmax(0,1.4fr)_minmax(0,0.7fr)_minmax(0,0.8fr)_minmax(0,0.6fr)]",
  columns: [
    { label: "Client name" },
    { label: "Total posts", align: "right" },
    { label: "Total posted", align: "right" },
    { label: "Backlogs", align: "right" },
  ],
};
