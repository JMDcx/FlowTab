import type { Data } from "./types";

export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

/** The same measurements govern the CSS tracks, slice, page dots and keyboard shortcuts. */
export function getGrid(
  width: number,
  height: number,
  reserved: number,
  data: Partial<Data>,
) {
  const wantedColumns = clamp(Math.round(data.columns ?? 6), 3, 10);
  const wantedRows = clamp(Math.round(data.rows ?? 3), 1, 6);
  const columns = Math.min(
    wantedColumns,
    Math.max(1, Math.floor((width - 24) / 94)),
  );
  const pager = 30;
  const available = Math.max(54, height - reserved - pager - 32);
  const rows = Math.min(wantedRows, Math.max(1, Math.floor(available / 86)));
  // At 1344 × 730 the six column grid is 864px wide. Scale down for narrow
  // windows and keep both axes proportional on high resolution displays.
  const unit = clamp(0.5 + 0.5 * Math.min(width / 1344, height / 730), 0.58, 2);
  const pitchX = Math.min(
    144 * unit,
    (width - 28) / columns,
    Math.max(98, height * 0.25),
  );
  const font = clamp(Math.round(13 * unit), 13, 18);
  const labelGap = clamp(Math.round(9 * unit), 5, 14);
  const labelSpace = data.hideNames ? 0 : font + labelGap + 5;
  const size = clamp(data.iconSize ?? 60, 35, 85);
  const preferredIcon = Math.min(
    (((pitchX * 88) / 144) * size) / 60,
    pitchX - 12,
  );
  const pitchY = Math.min(
    available / rows,
    Math.max(
      preferredIcon + labelSpace + 8,
      Math.min(Math.max(92, height * 0.1895), pitchX * 1.1),
    ),
  );
  const icon = Math.max(
    20,
    Math.round(Math.min(preferredIcon, pitchY - labelSpace - 6)),
  );
  return {
    columns,
    rows,
    capacity: columns * rows,
    pitchX,
    pitchY,
    icon,
    font,
    labelGap,
    pager,
  };
}

export function getPage(count: number, capacity: number, anchor: number) {
  const pages = Math.max(1, Math.ceil(count / capacity));
  const page = clamp(Math.floor(anchor / capacity), 0, pages - 1);
  return { pages, page, start: page * capacity };
}
