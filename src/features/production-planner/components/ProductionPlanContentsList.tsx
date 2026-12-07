import { useMemo, useState } from "react";

import { ContentsMoveToolbar } from "@/features/production-planner/components/ContentsMoveToolbar";
import { ProductionPlanContentCards } from "@/features/production-planner/components/ProductionPlanContentCards";
import { ProductionPlanContentApprovalFilter } from "@/features/production-planner/components/ProductionPlanContentApprovalFilter";
import {
  DEFAULT_CONTENT_APPROVAL_FILTER,
  type ContentApprovalFilterId,
} from "@/features/production-planner/constants/contentApprovalFilters";
import { productionPlanContentsListConfig } from "@/features/production-planner/constants/productionPlannerDirectory";
import { ProductionPlanLightboxProvider } from "@/features/production-planner/providers/ProductionPlanLightboxProvider";
import type { ProductionPlanContentsListProps } from "@/features/production-planner/types/contentActions";
import { filterContentsByApproval } from "@/features/production-planner/utils/contentApprovalFilterUtils";
import { canMoveContentToPosts } from "@/features/production-planner/utils/moveContentsToPostsUtils";
import { TableLoadingState } from "@/shared/components/LoadingSpinner";

function renderBody(props: ProductionPlanContentsListProps, filteredContents: ProductionPlanContentsListProps["contents"]) {
  if (props.isLoading) return <TableLoadingState />;
  if (filteredContents.length === 0 && !props.draftContent) {
    return (
      <div className="rounded-xl border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
        {props.contents.length === 0
          ? (props.emptyMessage ?? productionPlanContentsListConfig.emptyMessage)
          : "No content matches this approval filter."}
      </div>
    );
  }
  return <ProductionPlanContentCards list={props} filteredContents={filteredContents} />;
}

export function ProductionPlanContentsList(
  props: ProductionPlanContentsListProps,
) {
  const [approvalFilter, setApprovalFilter] = useState<ContentApprovalFilterId>(
    DEFAULT_CONTENT_APPROVAL_FILTER,
  );

  const filteredContents = useMemo(
    () => filterContentsByApproval(props.contents, approvalFilter),
    [props.contents, approvalFilter],
  );
  const eligibleInView = filteredContents.filter(canMoveContentToPosts);
  const selectedIds = props.selectedContentIds ?? [];

  return (
    <section className="w-full min-w-0 rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex flex-col gap-4 border-b border-border px-6 py-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="text-sm font-semibold">
            {productionPlanContentsListConfig.title}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {productionPlanContentsListConfig.description}
          </p>
        </div>
        <ProductionPlanContentApprovalFilter
          value={approvalFilter}
          onChange={setApprovalFilter}
          disabled={props.isLoading || props.contents.length === 0}
        />
      </div>

      <ProductionPlanLightboxProvider
        items={filteredContents}
        actions={{
          canEdit: props.canEdit,
          canEditManagerApproval: props.canEditManagerApproval,
          canEditShootInchargeApproval: props.canEditShootInchargeApproval,
          canEditClientApproval: props.canEditClientApproval,
          canEditShootCompleted: props.canEditShootCompleted ?? false,
          lockDetails: props.lockDetails ?? false,
          showMutations: props.showMutations ?? true,
          onSave: props.onSave,
          onDuplicate: props.onDuplicate,
          onDelete: props.onDelete,
        }}
      >
        {props.canMoveToPosts && eligibleInView.length > 0 ? (
          <ContentsMoveToolbar
            eligibleCount={eligibleInView.length}
            allSelected={eligibleInView.every((item) => selectedIds.includes(item.id))}
            selectedCount={selectedIds.length}
            onToggleAll={props.onToggleSelectAllEligible}
            onMove={props.onOpenMoveTo}
          />
        ) : null}
        <div className="p-4 sm:p-5">{renderBody(props, filteredContents)}</div>
      </ProductionPlanLightboxProvider>
    </section>
  );
}
