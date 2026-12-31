import { clamp } from "./layout";

// Each tile keeps its original DOM slot during a drag. Only its visual position
// changes, so crossing an animating tile never changes the hit-test geometry.
export function previewSlot(index: number, origin: number, gap: number) {
  const compact = origin >= 0 && index > origin ? index - 1 : index;
  return compact >= gap ? compact + 1 : compact;
}

export function tileOffset(
  index: number,
  origin: number,
  gap: number | undefined,
  columns: number,
) {
  if (origin === index) return { visibility: "hidden" as const };
  if (gap === undefined) return;
  const pos = previewSlot(index, origin, gap);
  const dx = (pos % columns) - (index % columns);
  const dy = Math.floor(pos / columns) - Math.floor(index / columns);
  if (dx || dy)
    return { transform: "translate(" + dx * 100 + "%," + dy * 100 + "%)" };
}

type Bounds = { left: number; top: number; width: number };
export function locateSlot(
  bounds: Bounds,
  x: number,
  y: number,
  columns: number,
  pitchY: number,
  diameter: number,
  rows: number,
) {
  const pitchX = bounds.width / columns;
  const localX = x - bounds.left;
  const localY = y - bounds.top;
  const column = clamp(Math.floor(localX / pitchX), 0, columns - 1);
  const row = clamp(
    Math.floor((localY + (pitchY - diameter) / 2) / pitchY),
    0,
    rows - 1,
  );
  const dx = localX - (column + 0.5) * pitchX;
  const dy = localY - row * pitchY - diameter / 2;
  const index = row * columns + column;
  return {
    index,
    center: Math.hypot(dx, dy) <= diameter * 0.41,
    boundary: index + (dx > 0 ? 1 : 0),
    dx,
    dy,
  };
}
