import { isFolder, moveShortcut } from "./folders";
import type { Destination, Source } from "./folders";
import type { Data, Shortcut } from "./types";

function manualStarts(data: Data) {
  const breaks: number[] = [];
  if (Array.isArray(data.pageBreaks)) {
    let last = 0;
    for (const index of data.pageBreaks) {
      if (
        Number.isInteger(index) &&
        index > last &&
        index < data.links.length
      ) {
        breaks.push(index);
        last = index;
      }
    }
  }
  return breaks;
}

function pageSize(capacity: number) {
  return Number.isInteger(capacity) && capacity > 0 ? capacity : 1;
}

// Each manual section can occupy several pages in a small window.
export function pageStarts(data: Data, capacity: number): number[] {
  const starts = [0];
  const size = pageSize(capacity);
  let current = 0;
  for (const end of [...manualStarts(data), data.links.length]) {
    for (let i = current + size; i < end; i += size) starts.push(i);
    if (end < data.links.length) starts.push(end);
    current = end;
  }
  return starts;
}

function withPages(data: Data, links: Shortcut[], breaks: number[]): Data {
  const next = { ...data, links };
  if (breaks.length) next.pageBreaks = breaks;
  else delete next.pageBreaks;
  return next;
}

export function replaceRoot(
  data: Data,
  index: number,
  replacement: Shortcut[],
): Data {
  if (!data.links[index]) return data;
  const links = data.links.slice();
  links.splice(index, 1, ...replacement);
  const breaks = manualStarts(data).map((start) =>
    start > index ? start + replacement.length - 1 : start,
  );
  // Removing the only tile on a page may collapse two starts into one.
  return withPages(
    data,
    links,
    manualStarts({ ...data, links, pageBreaks: breaks }),
  );
}

export function ungroup(data: Data, index: number): Data {
  const folder = data.links[index];
  return folder && isFolder(folder)
    ? replaceRoot(data, index, folder.children)
    : data;
}

export function applyMove(
  data: Data,
  capacity: number,
  from: Source,
  to: Destination & { page?: number },
  name: string,
): { data: Data; anchor: number } {
  const item = data.links[from.index];
  const unchanged = { data, anchor: item ? from.index : 0 };
  if (!item || !Number.isInteger(to.index) || to.index < 0) return unchanged;

  const size = pageSize(capacity);
  const starts = pageStarts(data, size);
  const pageOf = (index: number) => {
    const next = starts.findIndex((start) => start > index);
    return (next < 0 ? starts.length : next) - 1;
  };
  const origin = pageOf(from.index);
  const insert = to.kind === "insert";
  const target = insert && to.page !== undefined ? to.page : pageOf(to.index);
  if (!Number.isInteger(target) || target < 0 || target > starts.length)
    return unchanged;

  const counts = starts.map(
    (start, i) => (starts[i + 1] ?? data.links.length) - start,
  );
  const removesRoot =
    from.child === undefined || (isFolder(item) && item.children.length === 1);
  if (removesRoot) counts[origin]--;
  const newPage = target === starts.length;
  if (newPage) counts.push(0);

  let anchor = to.index;
  if (insert) {
    // A drop into a vacant cell appends to the page, even when it is sparse.
    const base =
      (starts[target] ?? data.links.length) -
      Number(removesRoot && origin < target);
    const slot = to.page === undefined ? to.index - base : to.index;
    anchor = base + Math.min(slot, counts[target], size - 1);
    counts[target]++;
    for (let i = target; counts[i] > size; i++) {
      counts[i]--;
      counts[i + 1] = (counts[i + 1] ?? 0) + 1;
    }
  } else if (removesRoot && from.index < to.index) {
    anchor--;
  }

  const links = moveShortcut(
    data.links,
    from,
    insert ? { kind: "insert", index: anchor } : to,
    name,
  );
  // Moving the last link to a new page changes its page but not its array index.
  const boundaryOnly =
    insert &&
    from.child === undefined &&
    origin !== target &&
    from.index === anchor;
  if (links === data.links && !boundaryOnly) return unchanged;

  const manual = new Set(manualStarts(data));
  const breaks: number[] = [];
  let offset = 0;
  let split = false;
  counts.forEach((count, page) => {
    if (manual.has(starts[page]) || (newPage && page === target)) split = true;
    if (!count) return;
    if (offset && split) breaks.push(offset);
    offset += count;
    // Retain gaps left by an explicit cross-page move. Do not persist all
    // the automatic page boundaries of the current screen.
    split = origin !== target && count < size;
  });

  return { data: withPages(data, links, breaks), anchor };
}
