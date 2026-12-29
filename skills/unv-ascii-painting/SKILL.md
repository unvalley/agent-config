---
name: unv-ascii-painting
description: Turn an image or described subject into selectable colored ASCII art for HTML, React, or plain text. Use for pictures drawn with text, Japanese AA requests, or decorations like the garland and sky on unvalley.me. Excludes large text banners and box diagrams.
---

# ASCII painting

## 1. Prepare the image

Inspect the supplied image. If the user only named a subject, draw an SVG
using [drawing a subject](references/drawing-a-subject.md) and
[subject.svg](assets/subject.svg). Always run the converter. Hand-typed
rows drift out of proportion.

Keep negative space around a subject. If a busy photo needs a cut-out,
ask before the first `rembg` run because it downloads a model (~170 MB).

```sh
uvx --from "rembg[cpu,cli]" rembg i in.jpg cut.png
```

## 2. Pick the size

Honor the requested width. Defaults are 400–1000 px standalone, 672 px in
an article, or 150 px in a margin. Keep web drawings below about 40,000
cells. Use `--width 480 --columns 80` for larger glyphs.

## 3. Convert

Use Node 22.18+ and `sharp` from the project or the skill's scripts folder.
If missing, install with `npm install --prefix <skill-dir>/scripts`.

```sh
node <skill-dir>/scripts/convert.mts <image> <outDir> [options]
```

| Source | Settings |
| --- | --- |
| Transparent cut-out, white or tinted paper, plain background, thin frame | Start with automatic ink detection and verify the report |
| Gradient visible behind the subject | Try `--ink-threshold 0.2` to `0.25` |
| White petals on white paper | Use `--ink chroma` only on white paper |
| Full scene, sky, or seascape | Use `--ink all --colours 24` and expect a filled rectangle |

Keep the default grid unless the user requests plain glyphs (グリッドなし,
マス目なし) or the drawing is a plain decoration. Use `--no-grid` for those.
Use `--blocks` for colored tiles or the unvalley.me garland and sky. Blocks
default to no grid. Add `--grid` to show both.

For small colorful details or sparkles, measure the subject and nearby
colors before choosing a range. Adjust the sample box to the image.

```sh
node <skill-dir>/scripts/hues.mts <image> --box 0.4,0.6,0.6,0.4
```

Use `--accent-hue` for distinct colors and the same `--sparkle-hue` range
for matching sparkles. Confirm `flowerKeys` in the report and inspect
`flowers.png`. For unvalley.me, read [site integration](references/unvalley-me.md)
before converting and use `--type-from ./flowerVineArt`.

## 4. Inspect before delivery

Open `preview.png` and compare both themes with the source. Check the ink
mode, warnings, silhouette, blank areas, and fine details. Look at
`light.png` and `dark.png` for full-size views. If needed, use the
[tuning guide](references/tuning.md), rerun, and inspect again.

## 5. Deliver

Report width, columns, ink mode, grid, blocks, and important adjustments.
Mention theme differences such as clouds becoming dim gaps on dark pages.

- **Standalone** — Set `--title` and `--lang ja` for Japanese. Show the preview
  and link `index.html`. Explain that the selectable text works offline in
  light and dark themes. Supply `ascii.txt` for uncolored text.
- **React** — Use `drawing.ts` with the site's `AsciiDrawing` type or copy
  [AsciiArt.tsx](assets/AsciiArt.tsx) beside it. Pass a unique `name`,
  `drawing`, grid and block settings from the report, and a `label` for
  meaningful images. Use `theme="class"` for class-based dark mode.
