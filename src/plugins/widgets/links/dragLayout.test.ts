import { locateSlot, previewSlot, tileOffset } from "./dragLayout";
test("a live insertion preview leaves one hole while crossing a row", () => {
  expect([0, 2, 3, 4, 5].map((i) => previewSlot(i, 1, 4))).toEqual([
    0, 1, 2, 3, 5,
  ]);
  expect(tileOffset(3, 1, 4, 3)?.transform).toBe("translate(200%,-100%)");
  expect([0, 1, 2, 3].map((i) => previewSlot(i, -1, 1))).toEqual([0, 2, 3, 4]);
});
test("the icon center and the gap between shortcuts are distinct", () => {
  const hit = (x: number, y: number) =>
    locateSlot({ left: 240, top: 208, width: 864 }, x, y, 6, 138, 88, 3);
  expect(hit(312, 252)).toMatchObject({ index: 0, center: true });
  expect(hit(382, 252)).toMatchObject({ boundary: 1, center: false });
  expect(hit(386, 252)).toMatchObject({ boundary: 1, center: false });
  expect(hit(456, 390)).toMatchObject({ index: 7, center: true });
});
