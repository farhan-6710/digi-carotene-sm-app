import { Accessibility } from "@dnd-kit/dom";
import { KeyboardSensor, PointerSensor } from "@dnd-kit/react";

// Only the handle starts a drag, so it can start at once, also with a finger
export const DRAG_SENSORS = [PointerSensor.configure({ activationConstraints: () => undefined }), KeyboardSensor];

const placeText = ({ data, index }) => `${data.label}, place ${index + 1}.`;

// What a screen reader says while an item is moved
const announcements = {
  dragstart: ({ operation }) => `Moving ${placeText(operation.source)}`,
  dragover: ({ operation }) => placeText(operation.source),
  dragend: ({ operation, canceled }) =>
    canceled ? `${operation.source.data.label} is back in its place.` : `Dropped ${placeText(operation.source)}`,
};
export const DRAG_PLUGINS = (defaults) => [...defaults, Accessibility.configure({ announcements })];

// Matches the row that is being moved
export const DRAGGED_ROW_SELECTOR = "[data-dnd-dragging]";
