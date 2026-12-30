import { TablePagination } from "@/components/shared/TablePagination";

// The page buttons of a list that the server sends page by page. list: its answer, { page, page_count }.
// The first page is 0 for the server and 1 on the screen
export function ServerTablePagination({ list, onPageChange }) {
  return (
    <TablePagination
      page={list.page + 1}
      pageCount={list.page_count}
      onPageChange={(newPage) => onPageChange(newPage - 1)}
    />
  );
}
