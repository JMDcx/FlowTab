import type { Folder, Link, Shortcut } from "./types";

export type Source = { index: number; child?: number };
export type Destination =
  | { kind: "insert"; index: number }
  | { kind: "merge"; index: number }
  | { kind: "inside"; index: number; child: number };

export function isFolder(item: Shortcut): item is Folder {
  return "children" in item && Array.isArray(item.children);
}

export function flattenLinks(items: Shortcut[]): Link[] {
  return items.flatMap((item) => (isFolder(item) ? item.children : [item]));
}

function at(items: Shortcut[], from: Source): Shortcut | undefined {
  const item = items[from.index];
  if (from.child === undefined) return item;
  if (item && isFolder(item)) return item.children[from.child];
}

export function removeShortcut(items: Shortcut[], from: Source): Shortcut[] {
  if (!at(items, from)) return items;
  const next = items.slice();
  const item = next[from.index];
  if (
    from.child === undefined ||
    !isFolder(item) ||
    item.children.length === 1
  ) {
    next.splice(from.index, 1);
  } else {
    const children = item.children.slice();
    children.splice(from.child, 1);
    next[from.index] =
      children.length === 1 ? children[0] : { ...item, children };
  }
  return next;
}

// Target items use original indices. Insertion slots (insert.index or
// inside.child) refer to the list *after* removing the dragged item.
export function moveShortcut(
  items: Shortcut[],
  from: Source,
  to: Destination,
  folderName: string,
): Shortcut[] {
  const moving = at(items, from);
  if (!moving || !Number.isInteger(to.index) || to.index < 0) return items;

  if (to.kind === "insert") {
    if (from.child === undefined && to.index === from.index) return items;
    const next = removeShortcut(items, from);
    if (to.index > next.length) return items;
    next.splice(to.index, 0, moving);
    return next;
  }

  const target = items[to.index];
  if (!target || isFolder(moving)) return items;
  const same = from.index === to.index;
  let folder: Folder;
  if (to.kind === "merge") {
    if (same) return items;
    folder = isFolder(target)
      ? { ...target, children: [...target.children, moving] }
      : { name: folderName, children: [target, moving] };
  } else {
    if (!isFolder(target) || !Number.isInteger(to.child) || to.child < 0)
      return items;
    // Reordering two children must never dissolve their folder mid-move.
    const children = target.children.slice();
    if (same && from.child !== undefined) {
      if (from.child === to.child) return items;
      children.splice(from.child, 1);
    }
    if (to.child > children.length) return items;
    children.splice(to.child, 0, moving);
    folder = { ...target, children };
  }

  const next = same ? items.slice() : removeShortcut(items, from);
  // Account for a top-level item removed before the destination.
  const shift = from.index < to.index ? items.length - next.length : 0;
  next[to.index - shift] = folder;
  return next;
}
