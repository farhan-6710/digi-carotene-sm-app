import { DragDropProvider } from "@dnd-kit/react";

import { SortableRow } from "@/components/shared/SortableRow";
import { DRAG_PLUGINS, DRAG_SENSORS } from "@/constants/shared/sortableList";
import { moveItem } from "@/utils/shared/listOrder";

// A list that people put in order themselves: drag the handle of a row, or use the keyboard on it.
// It shows all rows, without pages, so that every place can be reached.
// canSort: false hides the handles. disabled: no dragging for a moment, such as while the order is saved.
// getLabel: the name of an item, for screen readers. onSort: gets the items in their new order.
// renderRow: gets an item and its index, and returns what stands next to the handle
export function SortableList({
  items, getId = (item) => item.id, getLabel, canSort, disabled, onSort, renderRow, as: List = "ul", rowClassName,
}) {
  function handleDragEnd({ canceled, operation }) {
    const { initialIndex, index } = operation.source;
    if (!canceled && index !== initialIndex) onSort(moveItem(items, initialIndex, index));
  }

  return (
    <DragDropProvider sensors={DRAG_SENSORS} plugins={DRAG_PLUGINS} onDragEnd={handleDragEnd}>
      <List className="divide-y">
        {items.map((item, index) => (
          <SortableRow
            key={getId(item)}
            id={getId(item)}
            index={index}
            label={getLabel(item)}
            hasHandle={canSort && items.length > 1}
            disabled={disabled}
            className={rowClassName}
          >
            {renderRow(item, index)}
          </SortableRow>
        ))}
      </List>
    </DragDropProvider>
  );
}
