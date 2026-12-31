import { applyMove, pageStarts, replaceRoot } from "./pageGroups";
import type { Data, Folder, Link } from "./types";

const link = (url: string): Link => ({ url });
const a = link("a"),
  b = link("b"),
  c = link("c"),
  d = link("d"),
  e = link("e"),
  f = link("f");
const folder: Folder = { name: "Group", children: [a, b] };
const data: Data = { links: [a, b, c, d, e, f], linkOpenStyle: true };

function insert(items: Data, from: number, page: number, index: number) {
  return applyMove(
    items,
    3,
    { index: from },
    { kind: "insert", page, index },
    "Folder",
  );
}

describe("manual shortcut pages", () => {
  it("paginates old data and always has a first page", () => {
    expect(pageStarts(data, 3)).toEqual([0, 3]);
    expect(pageStarts({ ...data, links: [] }, 3)).toEqual([0]);
    expect(pageStarts({ ...data, pageBreaks: [2, 5] }, 3)).toEqual([0, 2, 5]);
  });

  it("ignores invalid, repeated and descending starts", () => {
    const bad = { ...data, pageBreaks: [0, -1, 1.5, 3, 3, 1, 6, NaN, 5, 7] };
    expect(pageStarts(bad, 6)).toEqual([0, 3, 5]);
    expect(pageStarts(data, 0)).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("only subdivides large sections when the viewport shrinks", () => {
    const manual = { ...data, pageBreaks: [1, 5] };
    expect(pageStarts(manual, 2)).toEqual([0, 1, 3, 5]);
    expect(pageStarts(manual, 6)).toEqual([0, 1, 5]);
    expect(manual.pageBreaks).toEqual([1, 5]);
    const next = insert(manual, 2, 1, 0);
    expect(next.data.pageBreaks).toEqual([1, 5]);
    expect(next.data.links).toEqual([a, c, b, d, e, f]);
    expect(next.anchor).toBe(1);
  });

  it("creates a new page even when the item stays at its absolute index", () => {
    const first = { ...data, links: [a, b, c] };
    const next = insert(first, 2, 1, 0);
    expect(next.data.links).toEqual(first.links);
    expect(next.data.pageBreaks).toEqual([2]);
    expect(next.anchor).toBe(2);
    expect(pageStarts(JSON.parse(JSON.stringify(next.data)), 18)).toEqual([
      0, 2,
    ]);
    expect(first).not.toHaveProperty("pageBreaks");
  });

  it("preserves the receiving page, even with a gap on an earlier page", () => {
    const next = insert({ ...data, links: [a, b, c, d] }, 0, 1, 2);
    expect(next).toEqual({
      data: { ...data, links: [b, c, d, a], pageBreaks: [2] },
      anchor: 3,
    });
    const back = insert(next.data, 2, 0, 1);
    expect(back.data.links).toEqual([b, d, c, a]);
    expect(pageStarts(back.data, 3)).toEqual([0, 3]);
    expect(back.anchor).toBe(1);
  });

  it("flows excess items forward, then removes empty source pages", () => {
    const next = insert(data, 1, 1, 0);
    expect(next.data.links).toEqual([a, c, b, d, e, f]);
    expect(pageStarts(next.data, 3)).toEqual([0, 2, 5]);
    expect(next.anchor).toBe(2);
    const back = insert(next.data, 5, 0, 2);
    expect(back.data.links).toEqual([a, c, f, b, d, e]);
    expect(pageStarts(back.data, 3)).toEqual([0, 3]);
    expect(back.anchor).toBe(2);
  });

  it("collapses a single-item source preceding the target", () => {
    const next = insert({ ...data, pageBreaks: [1, 3] }, 0, 2, 1);
    expect(next.data.links).toEqual([b, c, d, a, e, f]);
    expect(pageStarts(next.data, 3)).toEqual([0, 2, 5]);
    expect(next.anchor).toBe(3);
  });

  it("merges across pages using original indices and anchors on the folder", () => {
    const next = applyMove(
      data,
      3,
      { index: 0 },
      { kind: "merge", index: 3 },
      "Folder",
    );
    expect(next.data.links).toEqual([
      b,
      c,
      { name: "Folder", children: [d, a] },
      e,
      f,
    ]);
    expect(next.data.pageBreaks).toEqual([2]);
    expect(next.anchor).toBe(2);
  });

  it("moves a child across pages and reorders inside a pair", () => {
    const manual = { ...data, links: [folder, c, d], pageBreaks: [1] };
    const moved = applyMove(
      manual,
      3,
      { index: 0, child: 0 },
      { kind: "insert", page: 1, index: 1 },
      "Folder",
    );
    expect(moved.data.links).toEqual([b, c, a, d]);
    expect(moved.anchor).toBe(2);
    expect(moved.data.pageBreaks).toEqual([1]);
    const inner = applyMove(
      manual,
      3,
      { index: 0, child: 0 },
      { kind: "inside", index: 0, child: 1 },
      "Folder",
    );
    expect(inner.anchor).toBe(0);
    expect(inner.data.links).toEqual([{ ...folder, children: [b, a] }, c, d]);
    expect(inner.data.pageBreaks).toEqual([1]);
  });

  it("adjusts or removes manual starts on expand, replace and delete", () => {
    const manual = { ...data, links: [folder, c, d], pageBreaks: [1, 2] };
    const expanded = replaceRoot(manual, 0, [a, b]);
    expect(expanded.pageBreaks).toEqual([2, 3]);
    expect(replaceRoot(expanded, 2, [e]).pageBreaks).toEqual([2, 3]);
    expect(replaceRoot(expanded, 2, []).pageBreaks).toEqual([2]);
    expect(replaceRoot(expanded, 3, []).pageBreaks).toEqual([2]);
    expect(replaceRoot(manual, 0, []).pageBreaks).toEqual([1]);
    expect(manual.pageBreaks).toEqual([1, 2]);
  });

  it("does not alter persisted data on invalid moves", () => {
    expect(insert(data, 0, -1, 0).data).toBe(data);
    expect(insert(data, 0, 3, 0).data).toBe(data);
    expect(insert(data, 8, 0, 0).data).toBe(data);
    expect(insert(data, 1, 0, 1).data).toBe(data);
  });
});
