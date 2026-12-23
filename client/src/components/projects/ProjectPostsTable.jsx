import { Link } from "react-router";
import { Plus } from "lucide-react";

import { ProjectPostsTableRow } from "@/components/projects/ProjectPostsTableRow";
import { PROJECT_POSTS_TABLE } from "@/constants/projects/projectPostsTable";
import { useProjectPostsFilters } from "@/hooks/projects/useProjectPostsFilters";
import { DeletePostsBar } from "@/components/posts/DeletePostsBar";
import { PostStatusFilter } from "@/components/posts/PostStatusFilter";
import { POST_STATUS_SELECT_ALL } from "@/constants/posts/postStatusSelect";
import { DataTable } from "@/components/shared/DataTable";
import { TableFilters } from "@/components/shared/TableFilters";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";
import { Button } from "@/components/ui/button";

// The posts of a project. getPostPath: gives the address of a post, when a click on a row should open it
export function ProjectPostsTable({ posts, canDelete = false, addPostHref, getPostPath, onEditPost }) {
  const { filteredPosts, statusFilter, setStatusFilter } = useProjectPostsFilters(posts);
  const selection = useBulkSelection(canDelete ? filteredPosts.map((post) => post.id) : []);
  const columns = useBulkSelectColumns(PROJECT_POSTS_TABLE.columns, {
    enabled: canDelete,
    allVisibleSelected: selection.allVisibleSelected,
    onToggleAllVisible: selection.toggleAllVisible,
    ariaLabel: "Select all posts",
    disabled: filteredPosts.length === 0,
  });

  return (
    <DataTable
      title={PROJECT_POSTS_TABLE.title}
      description={PROJECT_POSTS_TABLE.description}
      gridClass={canDelete ? PROJECT_POSTS_TABLE.bulkGridClass : PROJECT_POSTS_TABLE.gridClass}
      columns={columns}
      emptyMessage={PROJECT_POSTS_TABLE.emptyMessage}
      isEmpty={filteredPosts.length === 0}
      count={filteredPosts.length}
      headerAside={
        <TableFilters
          title="Post filters"
          activeCount={statusFilter !== POST_STATUS_SELECT_ALL ? 1 : 0}
          leading={
            <>
              {canDelete ? (
                <DeletePostsBar selectedIds={selection.selectedIds} onClear={selection.clear} />
              ) : null}
              {addPostHref ? (
                <Button asChild size="sm" className="w-full sm:w-auto">
                  <Link to={addPostHref}>
                    <Plus aria-hidden="true" />
                    Add Post
                  </Link>
                </Button>
              ) : null}
            </>
          }
        >
          <PostStatusFilter value={statusFilter} onChange={setStatusFilter} />
        </TableFilters>
      }
    >
      {filteredPosts.map((post) => (
        <ProjectPostsTableRow
          key={post.id}
          post={post}
          canDelete={canDelete}
          selected={selection.isSelected(post.id)}
          onToggleSelect={selection.toggle}
          postPath={getPostPath?.(post.id)}
          onEditPost={onEditPost}
        />
      ))}
    </DataTable>
  );
}
