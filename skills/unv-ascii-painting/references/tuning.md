# Tune an ASCII drawing

Compare `preview.png` with the original. Use `light.png` and `dark.png` at
full size for details. Change one setting at a time. For an SVG you drew,
correct the source geometry first.

| What you see | Change |
| --- | --- |
| The background is drawn as glyphs | `--ink paper` or `background`, a higher `--ink-threshold`, or cut the subject out |
| Pale petals disappear on white paper | See the white petal settings below |
| Speckle of single glyphs around the subject | raise `--coverage` (0.25–0.3) |
| Thin parts break up | lower `--coverage` (0.12), or more columns |
| Too many slashes, looks scratchy | `--edges 0.95`, a higher `--edge-coherence` (0.4), or `--no-edges` |
| A big shape of one colour is an even texture (a body, a pale rose) | `--local 0.5`–`1`, so its modelling shows |
| Too dense and heavy for a light, airy look | `--darkness lightness` (the garland's rule: pale colours get sparse glyphs) |
| A hue close to the paper in lightness disappears | Try `--ink background` and compare the edges |
| Stems read as blobs | `--edges 0.85` |
| A small vivid detail came out brown or grey, or is missing | `--accent-hue <range>` measured with `hues.mts`; lower `--accent` (0.08) if it is only a few dabs |
| Petals or leaves turned the accent's colour | the `--accent-hue` range is too wide: narrow it away from their hues |
| A full-bleed drawing has no line glyphs | expected: with `--ink all` every cell is fully covered, and lines go only on thin parts |
| Colours look muddy | more `--colours` (16–24), or `--seed "#hex"` to give a colour its own entry |
| Pale parts are tiny dots that vanish on a white page | `--ramp "::+*ox%#@"`, so the palest cells get `:` |
| A colour barely shows on one page | raise `--min-contrast` (default 1.8; 2–2.5 for very pale or very dark subjects) |
| The accent hue is off | Use `--hue-map` to shift its range |
| Wrong way round, or should face the other way | `--flop` |
| Blocks look heavy, or the glyphs get lost on them | `--block-shade 8,30`; or more columns, so each tile is smaller |
| Blocks look faint | `--block-shade 20,55` |
| The user wants other flower colours | `--hue-map 225-350:196-206` (violets to sky blue), or `--recolour garland` for the garland's own recolouring |

## White petals on white paper

Start with `--ink chroma`. Add `--fill` only for holes in petals because it
can also fill loops between stems. Sample a petal color for `--seed` and
try `--min-contrast 2 --ramp "::+*ox%#@"`. Expect warm grey on light pages
and white on dark ones.

## Compare runs

Use `--score` to compare `fidelity` for the same source. It measures how
closely the light-theme glyphs reproduce tone and detail, excluding the
grid and tiles. Check the actual rendering in both themes before delivery.
