---
name: unv-japanese-ui
description: Designs and reviews Japanese text and input in web interfaces - the lang attribute, font stacks, line-height and palt, line breaking (auto-phrase, BudouX, kinsoku), CJK spacing, emphasis without italics, character counts, IME-safe input (Enter during conversion, full-width digits), forms (name order, furigana, addresses, postal codes), and ja-JP dates, yen, and sorting. Use when building or reviewing a page, CSS, component, or form that shows Japanese text or takes Japanese input; when Japanese text breaks mid-word, overflows, or renders Chinese glyph shapes; when Enter submits while an IME is still converting; and when a form rejects full-width input or lacks furigana.
---

# Japanese UI

Browser defaults and most UI guidance assume Latin text: spaces between
words, italics for emphasis, one keystroke per character. Japanese has none
of these. A line may break between almost any two characters, there is no
italic, and nearly every word is typed through an IME that composes kana and
converts them to kanji before anything is final. Interfaces built on the
Latin assumptions break headings mid-word, render kanji in Chinese shapes,
send half-converted messages, and reject 「０９０」 as not a number. This
skill designs and reviews Japanese typography and Japanese input on the web.

The rule above all others: never lose or wrongly submit what the user typed
through an IME, and accept input the way Japanese keyboards produce it. A
message sent mid-conversion, or a phone number refused for being full-width,
costs more than any typographic flaw.

Where they are installed, other skills own the details this one points to:
Japanese copy and prose in `unv-japanese-writing`; the type scale, measure, and
font loading in general in `better-typography`; labels, errors, and focus in
`better-accessibility`; debouncing and last-request-wins for search in
`unv-async-ui`; keyboard shortcuts in `unv-keyboard-ui`; tables and number columns
in `unv-data-tables`. The general craft rules are in `unv-design-principles`. For
Japanese text, the values below replace the Latin defaults those skills
give, such as headings at line-height 1.1, negative letter-spacing on
headings, and a measure in `ch`. Code for each rule is in
[references/patterns.md](references/patterns.md), and the source for every
number and support claim is in [references/sources.md](references/sources.md).
Browser support below is as of December 2026.

## 1. Declare the language

- Set `lang="ja"` on `<html>`, or on the element that holds Japanese text in a
  multilingual page. Mark English passages inside it with `lang="en"`.
- Kanji share code points with Chinese characters (Han unification), and the
  browser picks the font, and so the glyph shape, from `lang`. Without it, a
  device whose system language isn't Japanese can draw 直 or 骨 in Chinese
  forms.
- `lang="ja"` also selects Japanese line breaking, and `word-break:
  auto-phrase` does nothing without it.
- Select Japanese text in CSS with `:lang(ja)`, not a class.

## 2. IME input: never act on text that is still being composed

Typing Japanese takes two steps: keystrokes compose kana, then Space converts
and Enter confirms. Between `compositionstart` and `compositionend`, the
field holds text the user has not committed, and Enter means "confirm", not
"submit".

- **Enter to submit or send** ignores the Enter that confirms a conversion:
  return early when `event.isComposing || event.keyCode === 229`, before
  `preventDefault()`, so the IME still receives the key. In React, read
  `e.nativeEvent.isComposing`; React's keyboard event has no `isComposing`.
- Keep the `keyCode === 229` check although `keyCode` is deprecated. Safari
  fires `compositionend` before the confirming Enter's `keydown`, so
  `isComposing` is already `false` there, and only `keyCode` (229) gives it
  away (MDN; WebKit bug 165004). WebKit enabled a fix in April 2026 and
  disabled it again in June 2026 after regressions (bug 317127), so assume
  the old order. Where `keyCode` is banned, ignore an Enter that arrives
  within 50 ms of `compositionend`, comparing `event.timeStamp` values
  (Chrome's IME-safe Enter guide).
- The same applies to every key an IME uses: Escape and arrow keys during
  composition belong to the IME, not to your shortcuts or menus.
- **Don't rewrite the value while composing.** A mask, `slice(0, max)`,
  case change, digit filter, or width conversion in `onChange` replaces text
  the IME still owns, so the composition is cut, duplicated, or erased. A
  digits-only filter can erase everything a user with the IME on types. Apply
  them on `compositionend`, blur, or submit. Over a length limit, show
  「205/200」 and an error instead of cutting the text.
- **Don't validate while composing.** An error for 「やまd」 is noise.
  Validate on blur or submit.
- **Live search and suggestions wait for `compositionend`.** Skip `input`
  events while composing (`InputEvent.isComposing`, or a flag set by the
  composition events), then search with the committed value at
  `compositionend`. Browsers differ in whether `input` comes before or after
  `compositionend`, so handle both and drop a query identical to the last one
  sent.
- **Accept both widths.** With the IME on, digits arrive full-width
  (０９０), and in kana mode the hyphen key types the long-vowel mark ー.
  Normalize with `normalize("NFKC")` (０→0, －→-, half-width ｶﾅ→カナ,
  full-width space→space), then strip the dash-like characters NFKC leaves
  alone: ‐ ― − ー. Normalize on blur and submit, never per keystroke.
- **`inputmode` only picks a virtual keyboard.** It brings up a number pad
  on phones but cannot turn a desktop IME off, and `ime-mode` is deprecated
  and never worked in Chrome or Safari. Normalization is required even with
  the right `inputmode`. Use `type="text" inputmode="numeric"` for postal
  codes and card numbers and `type="tel"` for phone numbers; never
  `type="number"` for codes, which rejects hyphens and adds a spinner.
- Normalize with NFKC only fields that are codes: digits, postal codes,
  phone and card numbers, email addresses, and furigana. Never names in
  kanji: NFC and NFKC both replace CJK compatibility ideographs (神 U+FA19
  becomes 神 U+795E), which changes how a registered name is written. Store
  names as typed, trimmed.

## 3. Forms for Japanese users

Names:

- Family name first: 姓, then 名, with `autocomplete="family-name"` and
  `"given-name"`. The tokens name the part, not its position. Never label
  them "first name" and "last name" in translation; the Digital Agency's form
  template uses 氏 and 名.
- Split only when something downstream needs the parts. One 氏名 field
  (`autocomplete="name"`) is simpler and fits names that don't divide into
  two parts (W3C, Personal names around the world).
- Ask for the reading (フリガナ) whenever names are sorted, searched by
  sound, read aloud, or matched against official records. A kanji name's
  reading cannot be derived from its characters: 東海林 can be しょうじ.
- Label the script you expect, フリガナ for katakana or ふりがな for
  hiragana, but accept hiragana, katakana, and half-width katakana, and
  convert to the one you store. Allow ー, the middle dot ・ in foreign names,
  and spaces.
- Don't fill the reading by capturing the IME's kana as the user types the
  name. It breaks with paste, autofill, predictive conversion, and phone
  keyboards. Ask for it in its own field.
- The HTML spec has no `autocomplete` token for readings. Don't reuse
  `family-name` or `given-name` on the フリガナ fields, or autofill puts the
  kanji there.

Addresses:

- Order from largest to smallest, as Japanese addresses are written: 郵便番号,
  都道府県, 市区町村, 町名・番地, 建物名・部屋番号.
- Map them to `autocomplete` tokens: `postal-code`; `address-level1` for
  都道府県; `address-level2` for 市区町村; `address-line1` for 町名・番地;
  `address-line2` for 建物名・部屋番号. The HTML spec names Japan's
  prefecture as level 1 and city as level 2. Or use one `street-address`
  textarea for everything after the prefecture.
- One field per postal code and phone number, never split into boxes.
  Autofill and paste can't fill split fields; the Digital Agency's text input
  guidance says the same of card numbers split into fours.
- Postal code lookup: once the field holds 7 digits (accept 1000001,
  100-0001, and １００－０００１), fill 都道府県, 市区町村, and 町域 from Japan
  Post's data, either the monthly 郵便番号データ (KEN_ALL CSV) or its
  郵便番号・デジタルアドレスAPI (since May 2025; needs a business account and is
  rate-limited). Fill only fields the user hasn't edited, keep them editable,
  let the user choose when a code covers several 町域, announce what was
  filled in a polite status, and never block submit because lookup failed.

Phone numbers:

- One `type="tel"` field with `autocomplete="tel"`. Normalize as in step 2,
  turn a leading +81 into 0 if you store domestic numbers, then check
  `^0\d{9,10}$`: landlines and 0120 numbers have 10 digits; mobile numbers
  (070, 080, 090, and 060 once it opens) and 0800 numbers have 11 (Ministry
  of Internal Affairs and Communications). Don't validate prefixes or force
  hyphen positions, which depend on the area code.

Required fields:

- Mark them with text, such as 必須 (the Digital Agency's input component
  shows 「※必須」), and the `required` attribute. A bare asterisk needs a
  legend. When nearly every field is required, mark the few optional ones
  任意 instead.

## 4. Fonts

- System stack: Hiragino Sans on macOS and iOS (W0 to W9 ship with macOS),
  Yu Gothic or Meiryo on Windows, Noto Sans JP where it is installed or
  served as a web font, then `sans-serif`.
- Yu Gothic on Windows: `"Yu Gothic"` at weight 400 selects Yu Gothic
  Regular, which renders thin and faint. Medium, added in Windows 10, is a
  separate family name. List `"Yu Gothic Medium"` before `"Yu Gothic"`,
  accepting that Chrome and Firefox then synthesize bold from Medium, or
  leave Yu Gothic out for Meiryo or a web font.
- Latin first: Japanese fonts include Latin letters and digits, usually
  plainer and wider than a Latin face. Browsers choose a font per character,
  so list the Latin face first and the Japanese faces after it; kana and
  kanji fall through. Check characters both fonts contain: a Latin font's …
  sits on the baseline, while Japanese text centers it. Restrict the Latin
  face with `unicode-range` when it takes over Japanese punctuation.
- Web fonts: a full Japanese font runs to megabytes (web.dev). Never ship one
  whole. Google Fonts serves Japanese families as `unicode-range` slices
  grouped by character frequency, so a page downloads only the slices it
  uses; Google reported clients downloading about 80% fewer bytes. Self-host
  with the same slicing, or subset a display face to the exact strings it
  sets.
- Use `font-display: swap` or `optional`, so text never waits for a font.
  `swap` can shift layout, and web.dev suggests `optional` or `fallback`
  where they fit. Consider system fonts for body text and a web font only
  for headings or brand moments.

## 5. Size, line-height, and letter-spacing

Kanji are full-width squares with dense strokes, so Japanese text needs more
leading than Latin text, and body text no smaller than 16px.

| Text | Size | line-height | letter-spacing |
| --- | --- | --- | --- |
| Body for reading | 16px or more | 1.7 (1.5 at least; 1.6 to 1.75) | 0.02em |
| Dense UI (tables, admin) | 14 to 17px | 1.2 to 1.3 | 0 |
| Headings | Per the scale | 1.4 to 1.5 | 0.02em up to 26px, 0.01em at 28 to 36px, 0 at 45px and up |
| One-line labels and buttons | 14 to 17px | 1 | 0.02em |

- Sizes, line heights, and letter-spacing are the Digital Agency design
  system's (DADS) text styles; body text is Std-16N-170. DADS treats 14px as
  an exception (footers, tight spots) and in principle allows nothing
  smaller.
- JLREQ (W3C, Requirements for Japanese Text Layout, §2.4.2) agrees: a
  line gap between half and one em, so line-height 1.5 to 2; close to one em
  once lines pass about 35 characters; and never more than one em. Wrapped
  headings get a gap of a third to half an em of their own size (§4.1.6).
- Measure Japanese line length in `em`. One full-width character is 1em,
  while `ch` is the width of a half-width 0, so `40ch` holds only about 20
  Japanese characters.
- No negative letter-spacing on Japanese headings. Tighten them with `palt`
  instead.
- `font-feature-settings: "palt"` sets kana and punctuation at proportional
  widths. Use it on headings, logos, and large short labels, where solid
  setting looks loose. Keep body text in solid setting (ベタ組み), the norm in
  JLREQ, without `palt`.
- Only `font-feature-settings` turns `palt` on.
  `font-variant-east-asian: proportional-width` is a different feature
  (`pwid`, which swaps glyphs), and `font-kerning` controls only `kern`.
- `font-feature-settings` replaces the whole inherited list, so repeat any
  other feature a heading needs: `"palt", "ss01"`.

## 6. Line breaking

Breaking between any two characters is right for Japanese body text. What
needs care is where a line must not break, and headings.

- **Kinsoku.** Small kana (ゃ, っ), the long-vowel mark ー, closing brackets,
  、 and 。 must not start a line (JLREQ §3.1.7). Set `line-break: strict`.
  The CSS WG resolved in 2024 that `normal` should also forbid breaks before
  small kana, but engines differed (WebKit allowed them under `normal` in
  `lang="ja"` text, Firefox never did), so `strict` is the portable choice.
- **Headings and short text.** `word-break: auto-phrase` breaks at phrase
  (文節) boundaries instead of mid-word, so a heading no longer splits as
  ユーザーインター / フェース. Chrome and Edge 119+, and only with
  `lang="ja"`; Firefox no; Safari in Technology Preview only. Elsewhere
  it falls back to normal breaking. Chrome recommends it for headings and
  short text, and JLREQ (§4.1.6) asks the same of wrapped headings: don't
  split proper nouns, don't start a line with a particle. Leave body
  paragraphs on normal breaking.
- Correct a bad phrase break with `<wbr>` where a break is allowed.
- Where phrase breaks must hold in every browser (a hero heading, a call to
  action), insert the break points with BudouX: its `<budoux-ja>` web
  component, or `parser.translateHTMLString()` at build time. It puts
  zero-width spaces between phrases and wraps the text in `word-break:
  keep-all; overflow-wrap: anywhere`.
- **Never `word-break: keep-all` on plain Japanese text.** It forbids breaks
  inside runs of CJK characters, and Japanese has no spaces, so a whole
  sentence becomes one unbreakable word that overflows. It is correct only
  after break points have been inserted (BudouX, `<wbr>`), and then always
  with `overflow-wrap: anywhere`.
- **URLs and long words.** `overflow-wrap: anywhere` on text containers lets
  a URL or a long Latin word break where it must. Not `word-break:
  break-all`, which breaks every English word to fix one URL. `anywhere` also
  lets flex and grid items shrink below the URL's length; use `break-word` on
  table cells, where that shrinking is unwanted.
- A phrase longer than the line, like a long katakana compound in a narrow
  card, still breaks inside under `auto-phrase` and doesn't overflow
  (checked in Chrome 156), but the break lands mid-word again. Give headings
  that break by phrase enough width for their longest phrase. BudouX output
  is different: it relies on `keep-all`, so it needs `overflow-wrap:
  anywhere`.
- **text-wrap.** `balance` on headings evens the line lengths (Chromium
  balances up to 6 lines, Firefox up to 10). Combine it with `auto-phrase`,
  or it balances by splitting words. `pretty` avoids a very short last line,
  which in Japanese is often a character or two and 。; Chrome 117+ and
  Safari 26, not Firefox, and it costs layout time.

## 7. Spacing between scripts, and punctuation

- Between kana or kanji and Latin letters or digits, JLREQ sets a quarter em
  of space (§3.2.6). Don't type spaces to get it: a typed space is content,
  so it appears in copied text, search, and character counts, and its width
  depends on the font. Set `text-autospace: normal` on prose instead.
- `text-autospace` works in Chrome 140, Firefox 145, and Safari 18.4, but all
  three start at `no-autospace` although the spec's initial value is `normal`
  (CSS WG issue 12386), so opt in explicitly. It adds nothing where a space
  is already typed, so it is safe on existing content.
- `text-spacing-trim` (Chrome 123+ only) trims the built-in space of
  full-width punctuation. Its default, `normal`, already collapses the gap
  between adjacent punctuation such as 」「; `trim-start` also halves opening
  brackets at the start of a line; `space-all` turns trimming off. It needs a
  font with the `halt` or `chws` feature. Leave the default unless the design
  says otherwise.
- `hanging-punctuation: allow-end` lets 、 and 。 hang past the end of the
  line; Safari only. Use it as an enhancement that the layout never depends
  on.

## 8. Emphasis and decoration

- Japanese fonts have no italic, so `font-style: italic` makes the browser
  slant the upright glyphs. Japanese typesetting emphasizes with a heavier or
  different face, color, 「」, emphasis dots (傍点), or a side line; italics
  are not among the methods JLREQ lists (§3.3).
- Reset elements that are italic by default (`em`, `cite`, `dfn`) to
  `font-style: normal` under `:lang(ja)`, and emphasize with weight. For
  傍点, use `text-emphasis: dot` in horizontal text and `sesame` in vertical
  text, the marks JLREQ names. Keep italics for Latin runs with a real italic
  face.
- Emphasis dots mark every character, so keep them to a few words. They are
  presentation only; keep `<em>` or `<strong>` for meaning.
- Underlines: kanji fill the em box down to below the alphabetic baseline,
  so an underline placed for Latin text crowds them. The CSS Text Decoration
  spec's own example sets `text-underline-position: under right` for
  `:lang(ja)` (`right` places it in vertical text). Add
  `text-underline-offset` if the line still crowds.

## 9. Truncation and counting

- Clamp multi-line text with `-webkit-line-clamp`, `display: -webkit-box`,
  `-webkit-box-orient: vertical`, and `overflow: hidden`. Unprefixed
  `line-clamp` hasn't shipped in any browser.
- Count characters for limits with `Intl.Segmenter("ja", { granularity:
  "grapheme" })`. `string.length`, `slice`, and `maxlength` count UTF-16
  code units, so 𠮷 counts 2 and a family emoji 8, and `slice` can cut one in
  half.
- Count width (full-width as 2, half-width as 1) only when the limit really is
  a width: a legacy system, a fixed print field, a spec that says 全角20文字.
  Take widths from Unicode East_Asian_Width (UAX #11), for example with the
  `get-east-asian-width` package, and settle the Ambiguous characters with
  the receiving system. Otherwise count graphemes, and state the rule by the
  field: 「100文字以内」.
- Enforce a limit by showing the count and an error, never by cutting text
  during composition (step 2).

## 10. Ruby and vertical writing

- Use `<ruby>` with `<rt>` for readings of rare kanji, names, and learning
  content, with `<rp>` parentheses for browsers that don't render ruby.
  Don't add ruby to ordinary UI text.
- Vertical writing (`writing-mode: vertical-rl`, with `text-combine-upright:
  all` on short numbers) suits literary and editorial pages. It is rarely
  worth it in application UI, where forms, tables, and controls are built
  horizontal. If you use it, test scrolling and mixed Latin text.

## 11. Dates, numbers, and money with Intl

Outputs below are from Node 26 (ICU 79); spot-check other engines.

- Dates: `Intl.DateTimeFormat("ja-JP", { year: "numeric", month: "long",
  day: "numeric", weekday: "short" })` gives 2026年12月7日(月), with
  half-width parentheses. If the design wants （月）, assemble it from
  `formatToParts`. `dateStyle: "medium"` gives 2026/12/07.
- 和暦: the locale `ja-JP-u-ca-japanese` gives 令和8年12月7日, and 令和元年 for
  an era's first year. Show it where users or documents expect it (official
  forms, insurance, birth dates), usually beside the Western year.
- Large numbers: `notation: "compact"` gives 1.2万, 1.2億, 1.2兆, and plain
  1234 below 10,000, because Japanese groups digits by 万.
- Yen: `{ style: "currency", currency: "JPY" }` gives ￥1,235 for 1234.5: no
  decimals, since the yen has no minor unit, and a full-width ￥ (U+FFE5) in
  ja-JP. `currencyDisplay: "name"` gives 1,234円. Never print yen with
  decimals or hard-code the sign.
- Relative time: `Intl.RelativeTimeFormat("ja")` gives 「3 日前」 with a space
  Japanese text usually omits; remove it, and use `numeric: "auto"` for 昨日
  and 明日.
- Time zones: store instants in UTC and format times that belong to Japan
  (opening hours, an event in Tokyo) with `timeZone: "Asia/Tokyo"`, so
  servers and users abroad see the right day. Japan has no daylight saving
  time. ja-JP times are 24-hour: 18:05.

## 12. Sorting: 五十音順 needs a reading

- `new Intl.Collator("ja")` sorts kana in 五十音 order and treats hiragana
  and katakana as equal (かとう = カトウ).
- It cannot sort kanji by how they are read. It orders kanji by a fixed
  character table, so 青木 (あおき) lands after 山田, and 鈴木 (すずき)
  after 渡辺. A list in 五十音順 of names in kanji needs a stored reading:
  sort by the reading, then by the name. Take index headings (あ行, か行)
  from the reading's first kana.

## 13. UI labels

Japanese copy and prose belong to `unv-japanese-writing`. For labels:

- Buttons and menu items: short nouns or verbal nouns (保存, 削除, 送信, 次へ),
  the same form everywhere, not 保存 in one place and 保存する in another.
- Messages and help text: whole sentences in です/ます throughout, ending in 。.
  Labels, buttons, and headings take no 。.
- A button names its result (「3件を削除」), not 「OK」.

## Verify with real Japanese text and a real IME

Lorem ipsum and English placeholders hide all of this. With real Japanese
content:

1. **Widths.** View at 320, 375, 768, and 1280 px with a heading that wraps
   to two and three lines, a long katakana word (アクセシビリティガイドライン),
   a URL inside a Japanese sentence, mixed text such as 「iPhone 17を2台」, and
   the longest real names and addresses.
2. **Glyphs.** On a device whose system language isn't Japanese, check that
   直 and 骨 render in their Japanese forms.
3. **IME, in every text field.** With the macOS Japanese input source and
   Microsoft IME on Windows: type, convert with Space, confirm with Enter.
   Nothing submits or sends on the confirming Enter, no text is cut or
   doubled, and search runs once after confirming. Repeat in Safari, whose
   event order differs, and with the Japanese keyboards on iOS and Android.
4. **Full-width input.** With the IME on, type ０９０ー１２３４ー５６７８,
   １００－０００１, and a full-width email address; paste them too. Type a
   reading in hiragana and in half-width katakana. All are accepted and
   normalized.
5. **Autofill.** Let Safari and Chrome fill a saved address; 都道府県 and
   市区町村 land in the right fields, and nothing lands in フリガナ.
6. **Line starts.** Scan wrapped paragraphs for 、。」ゃっー at the start of a
   line.

Report each check you could not run as not verified, and never describe IME
behavior you did not observe or read in the code.

## Reporting

One finding per line: `file:line`, what a Japanese user sees, and the fix.

Order by harm:

1. Lost or wrongly submitted input: Enter during conversion sends or
   submits; the value is cut, rewritten, or erased during composition.
2. Valid input refused or altered: full-width digits or ー rejected,
   hiragana refused in a reading field, 姓 and 名 in Western order, kanji
   names changed by normalization, autofill landing in the wrong field.
3. Wrong information: Chinese glyph shapes, kanji lists presented as
   五十音順, misformatted dates or yen, the wrong time zone, counts that
   disagree with the limit, search run on unconverted text.
4. Broken text: overflow from `keep-all` or URLs, kinsoku violations,
   headings split mid-word, synthesized italics.
5. Readability and polish: size, line-height, letter-spacing, `palt` on body
   text, spacing between scripts, punctuation trimming, label wording.
