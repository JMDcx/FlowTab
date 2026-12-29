<p align="center" style="margin: 0;">
  <img src="FlowTab_combine.png" alt="FlowTab" width="480" />
</p>

<p align="center" style="margin: 0.35rem 0 1rem;">
  A simple, personalized New Tab page for Chrome and Edge that keeps your data stored locally.
</p>

![FlowTab Screenshot](screenshot.png)

## Quick links

New profiles start with 18 shortcuts. Existing lists, including empty lists, keep their contents and order.
Select the dolphin in the top-right corner to search the catalog, add missing favorites, or create a custom shortcut.
The **Layout** tab controls rows, columns, icon size, corner radius and labels. The grid adapts to the window.

Right-click a shortcut to enter edit mode, then select an icon to change its name, address or artwork.
Drag to reorder shortcuts or drop one on a page dot to move it to that page.
Drag a gap between shortcuts to preview the adjacent page. Release a short drag to snap back, or drag farther to turn the page.
A light two-finger swipe on a trackpad, a mouse wheel or the arrow keys switches pages. Swiping past the last page returns to the first.
Use the gear in the top-left corner to manage widgets, backgrounds and local settings. The panels and page transitions respect reduced motion.

See the [icon credits](target/shared/sites/NOTICE.txt) and the [privacy policy](PRIVACY.md#shortcut-icons) for details about local and online icons.

## Usage

Install dependencies with `npm install` before running the following scripts.

- `npm run dev[:target]` Local development server
- `npm run build[:target]` Production build

To develop with external services you will additionally need to signup for your own API keys
and enter them into your `.env` file. Get started by copying the example provided `cp .env.example .env`.
Error reporting is disabled by default. If you want to enable Sentry for your own build, set `SENTRY_DSN` in `.env`.

## Acknowledgements

FlowTab is based on the excellent [Tabliss](https://github.com/joelshepherd/tabliss) project.
Many thanks to its original author and contributors for their work and inspiration.
