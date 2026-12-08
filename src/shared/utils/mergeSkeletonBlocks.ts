import type { SkeletonBlock } from "@/shared/types/skeleton";

/** Blocks closer than this (px) read as touching. The app's smallest real spacing between rows is 8px. */
const STACK_GAP = 4;
const SIDE_GAP = 1;
/** A merged box must stay square-cornered: an avatar's round radius would stretch into a pill. */
const MERGED_RADIUS = "6px";

const distance = (aStart: number, aSize: number, bStart: number, bSize: number) =>
  Math.max(aStart, bStart) - Math.min(aStart + aSize, bStart + bSize);

function touches(a: SkeletonBlock, b: SkeletonBlock): boolean {
  // Container backgrounds wrap other blocks by design.
  if (a.isContainer || b.isContainer) return false;
  const apartX = distance(a.x, a.width, b.x, b.width);
  const apartY = distance(a.y, a.height, b.y, b.height);
  return (apartX < 0 && apartY <= STACK_GAP) || (apartY < 0 && apartX <= SIDE_GAP);
}

function union<T extends SkeletonBlock>(a: T, b: T): T {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return {
    ...a,
    borderRadius: MERGED_RADIUS,
    x,
    y,
    width: Math.max(a.x + a.width, b.x + b.width) - x,
    height: Math.max(a.y + a.height, b.y + b.height) - y,
  };
}

/** Combines touching skeleton blocks, so elements with no space between them shimmer as one. */
export function mergeSkeletonBlocks<T extends SkeletonBlock>(blocks: T[]): T[] {
  return blocks.reduce<T[]>((merged, block) => {
    let current = block;
    let rest = merged;
    // A grown block can reach blocks it did not touch before, so repeat until it stops growing.
    for (let hit = rest.find((other) => touches(other, current)); hit; hit = rest.find((other) => touches(other, current))) {
      const found = hit;
      current = union(found, current);
      rest = rest.filter((other) => other !== found);
    }
    return [...rest, current];
  }, []);
}
