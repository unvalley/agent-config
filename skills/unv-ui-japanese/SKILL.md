---
name: unv-ui-japanese
description: Design or review Japanese web UI, typography, IME input, forms, and locale formatting. Use for Enter during conversion, full-width input, furigana, Japanese addresses, font stacks, line breaks, character limits, yen, dates, or sorting by reading.
---

# Japanese UI

Use [patterns](references/patterns.md) for CSS, DOM, and React examples.
Check [sources](references/sources.md) for typography guidance and browser
support. For prose use `unv-writing`, for shortcut handling `unv-ui-keyboard`,
and for search races `unv-ui-async`.

## 1. Language

Set `lang="ja"` on the page or Japanese passage so browsers choose Japanese
glyphs and breaking rules. Scope CSS with `:lang(ja)`.

## 2. Protect IME composition

- Before handling Enter, Escape, arrows, or calling `preventDefault()`, return
  if `event.isComposing || event.keyCode === 229`. Safari can deliver the
  confirming Enter after composition ends. In React read
  `e.nativeEvent.isComposing`. See the patterns for a timing fallback.
- While composing, keep the raw value. Never mask, truncate, normalize,
  validate, submit, or run live search. At `compositionend`, search the
  committed value and deduplicate any matching final input event.
- Normalize numeric codes on blur or submit before validation. Accept both
  widths with NFKC and strip spaces and dash variants including `-‐―−ー`.
  `inputmode` hints at a keyboard and cannot disable an IME.
- Keep kanji names as typed, apart from trimming. Even NFC can change
  compatibility ideographs. Limit conversions to fields that require them.

## 3. Forms

| Field | Input and autocomplete |
| --- | --- |
| 氏名 | One `name` field unless parts are needed. Then 姓 (`family-name`) before 名 (`given-name`) |
| 郵便番号 | One `type="text"` field with `inputmode="numeric"` and `postal-code`. Preserve leading zeros |
| 都道府県 → 市区町村 | `address-level1` → `address-level2` |
| 町名・番地 → 建物名・部屋番号 | `address-line1` → `address-line2` |
| 電話番号 | One `type="tel"` field with `autocomplete="tel"`. Accept full-width and unhyphenated input |

- For 五十音順, phonetic search, or pronunciation, collect フリガナ separately.
  Kanji alone cannot supply a reliable reading. Accept hiragana, katakana,
  half-width kana, ー, ・, and spaces. Convert to the labeled script.
  Never infer from IME keystrokes or reuse the name autofill tokens.
- Look up seven normalized postal digits. Fill only untouched fields,
  announce changes, allow corrections and multiple matches, and let users
  enter an address manually if lookup fails.
- For domestic phone storage, convert leading +81 to 0 and check 10 or 11
  digits beginning with 0. Avoid fixed prefix or hyphen patterns.
- Use `required` and visible 必須, or mark the few optional fields 任意.

## 4. Fonts

List the Latin face first, then Hiragino Sans, Yu Gothic Medium before
Yu Gothic (regular can look thin on Windows), Meiryo, Noto Sans JP, and
a generic fallback. Check punctuation and bold weights. Subset Japanese
web fonts with `unicode-range` and choose `font-display: swap` or `optional`.

## 5. Type and spacing

| Use | Size | Line height | Tracking |
| --- | --- | --- | --- |
| Reading | 16px+ | 1.6–1.75 | 0.02em |
| Dense UI | 14–17px | 1.2–1.3 | 0 |
| Headings | Project scale | 1.4–1.5 | 0–0.02em |
| Single-line labels | 14–17px | 1 | 0.02em |

Measure line length in `em`. Keep body text in ベタ組み without `palt`.
For short headings, try `font-feature-settings: "palt"` instead of negative
tracking. Repeat other required features when overriding the inherited list.

## 6. Line breaks

- Use `line-break: strict` for 禁則処理 and normal word breaking for prose.
  Use `overflow-wrap: anywhere` for URLs and long runs.
- For short headings try `word-break: auto-phrase` with `lang="ja"`. Add
  `<wbr>` or BudouX for consistent phrase boundaries across browsers.
- Avoid `keep-all` on plain Japanese. Use it only with inserted break
  points and an overflow fallback. Avoid `break-all` for mixed Latin prose.

## 7. Mixed scripts

Use `text-autospace: normal` for Japanese adjacent to Latin letters or
digits. Typed spaces affect copying, searching, and counts. Check font
and browser support before relying on punctuation trimming or hanging.

## 8. Emphasis

Reset synthetic italics on Japanese `em`, `cite`, and `dfn`. Keep semantic
markup and use weight or short 傍点 runs (`text-emphasis: dot`, or `sesame`
vertically). Check underline clearance with `text-underline-position`.

## 9. Limits

Count graphemes with `Intl.Segmenter("ja", { granularity: "grapheme" })`.
UTF-16 length and code point counts can split visible characters. Display
the count and error without cutting input. Use East Asian Width only for
explicit width constraints. Clamp previews in CSS.

## 10. Ruby and vertical text

Use `ruby`, `rt`, and fallback `rp` for readings where helpful. For editorial
vertical text, check `vertical-rl`, short numbers, Latin runs, and scrolling.

## 11. Dates and money

Use `Intl` with `ja-JP`, `ja-JP-u-ca-japanese` for 和暦, and explicit
`Asia/Tokyo` for Japan-local events. Use JPY currency formatting without
decimals and compact notation for 万, 億, and 兆. Check relative time spacing.

## 12. Sorting

For 五十音順 sort stored readings with `Intl.Collator("ja")`, then break
ties by name. Derive group headings from the first kana of each reading.

## 13. Labels

Use short, consistent action labels such as 「3件を削除」. Omit 。 on labels
and headings. Use complete です・ます sentences with 。 in help and errors.

## Verify and report

Check 320, 375, 768, and 1280 px with mixed scripts, long URLs, and wrapped
headings. Test glyphs on a non-Japanese system. With a real IME, convert,
cancel, confirm, and submit. Test pasting ０９０ー１２３４ー５６７８, autofill,
rare kanji, and emoji. Check Safari, Windows IME, and mobile keyboards
where available. Report untested platforms. Give `file:line`, impact,
and fix, prioritizing lost input, rejected data, wrong information, broken
layout, then polish.
