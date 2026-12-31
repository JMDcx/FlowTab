import { favorites, missingSites } from "./catalog";
import {
  Destination,
  flattenLinks,
  isFolder,
  moveShortcut,
  removeShortcut,
  Source,
} from "./folders";
import { ungroup } from "./pageGroups";
import { defaultData, Folder, Link, Shortcut } from "./types";

const a: Link = { url: "https://a.com", iconSource: "text", iconText: "A" };
const b: Link = { url: "https://b.com/docs", name: "Docs" };
const c: Link = { url: "https://c.com", customIcon: "data:image/png;base64,A" };
const d: Link = { url: "https://d.com" };
const group: Folder = { name: "工作", children: [a, b] };
const more: Folder = { name: "More", children: [c, d] };

function move(items: Shortcut[], from: Source, to: Destination) {
  return moveShortcut(items, from, to, "新建文件夹");
}

describe("shortcut folders", () => {
  it("pairs the target and dragged link in the original target's place", () => {
    const links = [a, b, c, d];
    const next = move(links, { index: 0 }, { kind: "merge", index: 2 });
    expect(next).toEqual([b, { name: "新建文件夹", children: [c, a] }, d]);
    expect(next[0]).toBe(b);
    expect(next[2]).toBe(d);
    expect(links).toEqual([a, b, c, d]);
  });

  it("appends a shortcut without renaming or mutating a folder", () => {
    const next = move([group, c], { index: 1 }, { kind: "merge", index: 0 });
    expect(next).toEqual([{ name: group.name, children: [a, b, c] }]);
    expect(group.children).toEqual([a, b]);
  });

  it("moves a whole folder across other shortcuts using its final index", () => {
    const next = move(
      [group, c, d],
      { index: 0 },
      { kind: "insert", index: 2 },
    );
    expect(next).toEqual([c, d, group]);
    expect(next[2]).toBe(group);
    expect(move(next, { index: 2 }, { kind: "insert", index: 0 })).toEqual([
      group,
      c,
      d,
    ]);
  });

  it("reorders a pair inside its folder without dissolving it", () => {
    const next = move(
      [group],
      { index: 0, child: 0 },
      { kind: "inside", index: 0, child: 1 },
    );
    expect(next).toEqual([{ name: group.name, children: [b, a] }]);
    expect(group.children).toEqual([a, b]);
  });

  it("brings a link out of a two-item folder and promotes the last item", () => {
    const next = move(
      [group, c],
      { index: 0, child: 0 },
      { kind: "insert", index: 2 },
    );
    expect(next).toEqual([b, c, a]);
    expect(next[0]).toBe(b);
    expect(next[2]).toBe(a);
  });

  it("moves between folders and preserves the original target index", () => {
    const next = move(
      [group, more],
      { index: 0, child: 1 },
      { kind: "inside", index: 1, child: 1 },
    );
    expect(next).toEqual([a, { name: more.name, children: [c, b, d] }]);
    expect(
      move(next, { index: 1, child: 1 }, { kind: "merge", index: 0 }),
    ).toEqual([{ name: "新建文件夹", children: [a, b] }, more]);
  });

  it("can ungroup in place or remove just one item", () => {
    const items = [c, group, d];
    expect(ungroup({ ...defaultData, links: items }, 1).links).toEqual([
      c,
      a,
      b,
      d,
    ]);
    expect(removeShortcut(items, { index: 1, child: 0 })).toEqual([c, b, d]);
    expect(removeShortcut(items, { index: 1 })).toEqual([c, d]);
  });

  it("keeps duplicate URLs distinct by index and preserves local icon data", () => {
    const duplicate = { ...c, name: "Second" };
    const items = move(
      [c, duplicate],
      { index: 1 },
      { kind: "merge", index: 0 },
    );
    expect(ungroup({ ...defaultData, links: items }, 0).links).toEqual([
      c,
      duplicate,
    ]);
  });

  it("keeps the input reference for invalid, nested and cancelled drops", () => {
    const items = [a, group, more];
    expect(move(items, { index: 1 }, { kind: "merge", index: 2 })).toBe(items);
    expect(
      move(items, { index: 1 }, { kind: "inside", index: 2, child: 0 }),
    ).toBe(items);
    expect(move(items, { index: 0 }, { kind: "insert", index: 0 })).toBe(items);
    expect(move(items, { index: 0 }, { kind: "merge", index: 0 })).toBe(items);
    expect(
      move(items, { index: 1, child: 0 }, { kind: "merge", index: 1 }),
    ).toBe(items);
    expect(move(items, { index: 0 }, { kind: "insert", index: -1 })).toBe(
      items,
    );
    expect(move(items, { index: 3 }, { kind: "merge", index: 1 })).toBe(items);
    expect(
      move(
        items,
        { index: 1, child: 0 },
        { kind: "inside", index: 1, child: 9 },
      ),
    ).toBe(items);
    expect(removeShortcut(items, { index: 0, child: 1 })).toBe(items);
    expect(ungroup({ ...defaultData, links: items }, 0).links).toBe(items);
  });

  it("reads old JSON and avoids adding sites already in a folder after JSON roundtrip", () => {
    const legacy = JSON.parse(JSON.stringify(defaultData));
    expect(legacy.links.some(isFolder)).toBe(false);
    const links = move(legacy.links, { index: 1 }, { kind: "merge", index: 0 });
    const restored = JSON.parse(JSON.stringify({ ...legacy, links }));
    expect(isFolder(restored.links[0])).toBe(true);
    expect(flattenLinks(restored.links)).toEqual(defaultData.links);
    expect(missingSites(restored.links, favorites)).toEqual([]);
  });
});
