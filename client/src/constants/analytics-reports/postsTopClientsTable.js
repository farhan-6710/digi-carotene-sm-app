// Texts, column widths and columns of the clients with the most posts
export const POSTS_TOP_CLIENTS_TABLE = {
  title: "Clients with the most posts",
  description: "How many are posted, and how many are not.",
  emptyMessage: "No posts in this period yet.",
  gridClass: "grid-cols-[minmax(0,1.4fr)_minmax(0,0.7fr)_minmax(0,0.8fr)_minmax(0,0.6fr)]",
  columns: [
    { label: "Client name" },
    { label: "Total posts", align: "right" },
    { label: "Posted", align: "right" },
    { label: "Not posted", align: "right" },
  ],
};
