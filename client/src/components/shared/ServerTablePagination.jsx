import { TablePagination } from "@/components/shared/TablePagination";

// The page buttons of a list that the server sends page by page. list: its answer, { rows, total, page, page_count }.
// The first page is 0 for the server and 1 on the screen
export function ServerTablePagination({ list, onPageChange }) {
  const { rows, total, page, page_count } = list;
  // Every page is full except the last one, so there the pages before it tell the size
  const isLastPage = page > 0 && page === page_count - 1;
  const pageSize = isLastPage ? (total - rows.length) / page : rows.length;

  return (
    <TablePagination
      page={page + 1}
      pageCount={page_count}
      onPageChange={(newPage) => onPageChange(newPage - 1)}
      total={total}
      pageSize={pageSize}
    />
  );
}
