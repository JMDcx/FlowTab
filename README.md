<p align="center">
  <img src="FlowTab_combine.png" alt="FlowTab" width="380" />
</p>

<p align="center">A new tab for Chrome and Edge with your shortcuts, a clock and a background you choose.</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/flowtab/hcigghnapflgdnbbbfhpomnmoieejjmm">Chrome Web Store</a> ·
  <a href="https://microsoftedge.microsoft.com/addons/detail/flowtab/hbfcimljjopfelcnkoecmljkjepokbmf">Microsoft Edge Add-ons</a> ·
  <a href="https://github.com/JMDcx/FlowTab/releases/tag/v0.3.0">v0.3.0 downloads</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

![FlowTab with the Tide clock and a six-column grid of shortcuts over Spirit Island](screenshot.png)

## Make it yours

New profiles start with 18 shortcuts. Updating keeps your saved links in order, including an intentionally empty grid. FlowTab stores settings in your browser profile and works without an account.

| To do this | Start here |
| --- | --- |
| Add a shortcut | Select the dolphin in the top right. Search 133 built-in sites or open **Custom** to enter a URL. |
| Change an icon | Right-click or hold a shortcut to enter edit mode, then click its tile. Choose a brand, letters, an uploaded image or a website icon. |
| Arrange sites | Drag between icons to reorder. Pause at the left or right edge to change pages, or drop onto a page dot. Drag past the last page to create another one. Press **Esc** during a drag to cancel. |
| Group sites | Hold one site over the center of another until the folder preview appears. Release to group them, or keep holding to open the folder. Click its title to rename it. |
| Organize a folder | Drag sites within the folder or back out to the grid. Choose **Organize → Ungroup** to keep all its sites on the grid. A folder with one site left becomes a regular shortcut. |
| Turn pages | Drag an empty area to preview a page, then release to switch or snap back. Trackpad swipes, wheel gestures and arrow keys also turn pages. |
| Adjust the grid | Open **Dolphin → Layout**. Set the row and column limits, icon size, corner radius and labels. Smaller windows automatically fit fewer tiles. |
| Change the clock | Open **Settings → Widgets → Time**. Choose Tide, Starlight, Flip, Matrix or Orbit. Tide is the default. Analogue mode is still available. |
| Change the background | Use **Settings → Background** for your own images, a gradient or Unsplash in a configured build. |
| Move to another browser | Export a JSON backup from Settings, then import it in the other profile. Keep your original local background images separately. |

Chrome uses your browser's default search engine. The Edge build offers a search provider setting.

## Screenshots

![Eight sites grouped in a folder named Workspace](docs/screenshots/06-folders.png)

| Built-in sites | Clock styles |
| --- | --- |
| ![Find AI tools and add them to the grid](docs/screenshots/02-sites.png) | ![Preview five clock styles in Settings](docs/screenshots/03-clocks.png) |
| **Layout controls** | **Edit a shortcut** |
| ![Set two rows and five columns with rounded square icons](docs/screenshots/04-layout.png) | ![Create an icon with two letters](docs/screenshots/05-icons.png) |

## Install a release ZIP

Download the ZIP for your browser from [Releases](https://github.com/JMDcx/FlowTab/releases) and extract it to a permanent folder. Open `chrome://extensions` or `edge://extensions`, enable **Developer mode**, choose **Load unpacked** and select the folder containing `manifest.json`. Use the same folder for later updates and click **Reload**. Store installs update through their respective stores.

## Build locally

Use Node.js 22 and npm. Run `npm ci` once, then choose a target.

| Command | Result |
| --- | --- |
| `npm run build:chrome-store` | Chrome extension in `dist/chrome-store/` |
| `npm run build:edge-store` | Edge extension in `dist/edge-store/` |
| `npm run dev:web` | Web development server |
| `npm test -- --runInBand` | Compile and run the unit tests |

The standalone GitHub packages use a gradient when no Unsplash client ID is configured. For a custom build, copy `.env.example` to `.env` and configure the optional services you use. Build-time client settings are visible in the compiled extension. Keep private credentials out of distributed packages. Sentry is disabled by default.

## Privacy and credits

The [privacy policy](PRIVACY.md) covers local storage, online icons and optional services. Built-in shortcuts and clock fonts are packaged locally.

FlowTab is based on [Tabliss](https://github.com/joelshepherd/tabliss) by Joel Shepherd and contributors. See the [license](LICENSE.txt), [icon credits](target/shared/sites/NOTICE.txt) and [font licenses](target/shared/fonts). The example backgrounds are photographs by Sergey Pesterev on [Unsplash](https://unsplash.com/@sickle).
