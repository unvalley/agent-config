# Sources

Where each number and support claim in [SKILL.md](../SKILL.md) comes from.
Browser support was read from MDN's browser-compat-data in December 2026;
recheck it there before relying on a version.

## Language and glyphs (step 1)

- W3C, Why use the language attribute? (one character, 雪, rendered in
  different shapes by `lang` alone; language affects line breaking):
  https://www.w3.org/International/questions/qa-lang-why

## IME input (step 2)

- MDN, Element: keydown event (`isComposing || keyCode === 229`;
  `compositionend` may fire before `keydown`, leaving `isComposing` false
  with `keyCode` 229): https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event
- Chrome, IME-safe Enter-to-submit (Safari's order; the 50 ms
  `event.timeStamp` alternative):
  https://developer.chrome.com/docs/modern-web-guidance/guides/forms/ime-safe-enter-submit
- WebKit bug 165004, wrong order of key and composition events on macOS
  (closed as a duplicate of 311717): https://bugs.webkit.org/show_bug.cgi?id=165004
- WebKit bug 311717, correct order turned on (April 2026):
  https://bugs.webkit.org/show_bug.cgi?id=311717
- WebKit bug 317127, the same behavior disabled after regression reports
  (June 2026): https://bugs.webkit.org/show_bug.cgi?id=317127
- React, common components (the keyboard event lists no `isComposing`;
  composition event handlers): https://react.dev/reference/react-dom/components/common
- MDN, `inputmode` (virtual keyboard only):
  https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode
- MDN browser-compat-data, `ime-mode` (deprecated; never in Chrome or
  Safari): https://github.com/mdn/browser-compat-data/blob/main/css/properties/ime-mode.json
- Checked in headless Chrome 158 on 2026-12-07, with the composition driven
  through the DevTools protocol (`Input.imeSetComposition`, then
  `Input.insertText`) rather than a real IME: an Enter `keydown` during
  conversion has `isComposing` true, and the committing `input` event
  arrives before `compositionend`, still with `isComposing` true.
- NFKC and NFC results (０→0, ー and − kept, 神 U+FA19 → U+795E) were run in
  Node 26.

## Forms (step 3)

- W3C, Personal names around the world (family name first in Japan; a
  single field where possible; a pronunciation field to sort Japanese
  names): https://www.w3.org/International/questions/qa-personal-names
- Digital Agency, input form template (labels unified to 氏 and 名):
  https://www.digital.go.jp/policies/servicedesign/designsystem/20230531-1
- Digital Agency design system, input text (「※必須」 label; don't split card
  numbers or email addresses across fields):
  https://design.digital.go.jp/dads/components/input-text/
- WHATWG HTML, autofill (`family-name`, `given-name`, `postal-code`,
  `address-level1` to `address-level4`; "in Japan the prefecture (level 1)
  precedes the city (level 2)"; no token for readings):
  https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill
- Japan Post, 郵便番号データダウンロード: https://www.post.japanpost.jp/zipcode/dl/index.html
- Japan Post, press release on the 郵便番号・デジタルアドレスAPI (May 2025):
  https://www.post.japanpost.jp/notification/pressrelease/2025/00_honsha/0526_02_01.pdf
- Ministry of Internal Affairs and Communications, 060 mobile numbers
  (mobile numbers are 11 digits): https://www.soumu.go.jp/main_sosiki/joho_tsusin/top/tel_number/060keitai.html
- Ministry of Internal Affairs and Communications, telephone number Q&A
  (0120 is 10 digits, 0800 is 11): https://www.soumu.go.jp/main_sosiki/joho_tsusin/top/tel_number/q_and_a.html

## Fonts (step 4)

- Microsoft, Yu Gothic font family (Medium added in Windows 10 version
  1507): https://learn.microsoft.com/en-us/typography/font-list/yu-gothic
- The thin Regular face and the Medium workarounds:
  https://neos21.github.io/poc-perfect-yu-gothic/
- Google, Google Fonts launches Japanese support (frequency-based
  `unicode-range` slices; about 80% fewer bytes):
  https://developers.googleblog.com/en/google-fonts-launches-japanese-support/
- web.dev, Reduce web font size (CJK fonts in megabytes; `unicode-range`;
  `swap` can shift layout, consider `optional` or `fallback`):
  https://web.dev/articles/reduce-webfont-size
- Hiragino Sans W0 to W9: present in /System/Library/Fonts on macOS 27.

## Size, line-height, letter-spacing (step 5)

- Digital Agency design system, typography (16px body baseline, 14px only as
  an exception; line heights 150% minimum, 160 to 175% for body, 140 to 150%
  for headings, 120 to 130% dense, 100% one line; letter-spacing 0.02em,
  0.01em, 0): https://design.digital.go.jp/foundations/typography/
- W3C, Requirements for Japanese Text Layout (JLREQ), §2.4.2 notes (line
  gap between half and one em; one em past 35 characters; never more than
  one em), §4.1.6 notes (a third to half an em between wrapped heading
  lines; don't split proper nouns or start a line with a particle), and
  §2.1.3 and §2.5.3 (solid setting): https://www.w3.org/TR/jlreq/
- MDN, `font-variant-east-asian` (`proportional-width` is `pwid`; no value
  maps to `palt`): https://developer.mozilla.org/en-US/docs/Web/CSS/font-variant-east-asian

## Line breaking (step 6)

- JLREQ §3.1.7, characters not starting a line: https://www.w3.org/TR/jlreq/
- CSS Text 3, `line-break` and `word-break: keep-all`:
  https://www.w3.org/TR/css-text-3/
- CSS WG issue 10363, `line-break: normal` and small kana (resolved August
  2024; WebKit and Gecko behaved differently):
  https://github.com/w3c/csswg-drafts/issues/10363
- Chrome, Introducing four new international features in CSS
  (`auto-phrase` from Chrome 119, Japanese, needs `lang="ja"`, for headings
  and short text; `<wbr>` to correct): https://developer.chrome.com/blog/css-i18n-features
- MDN browser-compat-data, `word-break` (`auto-phrase`: Chrome 119, Firefox
  no, Safari preview):
  https://github.com/mdn/browser-compat-data/blob/main/css/properties/word-break.json
- Checked in Chrome 156 on 2026-12-07: with `lang="ja"`, `auto-phrase` keeps
  「ユーザーインターフェースの」 on one line where it fits, and breaks inside it
  without overflowing where it doesn't, with or without `overflow-wrap`.
- BudouX JavaScript README (`loadDefaultJapaneseParser`,
  `translateHTMLString`, `applyToElement`, `<budoux-ja>`, zero-width spaces,
  `word-break: keep-all; overflow-wrap: anywhere`):
  https://github.com/google/budoux/blob/main/javascript/README.md
- MDN, `overflow-wrap` (`anywhere` counts in min-content, `break-word` does
  not): https://developer.mozilla.org/en-US/docs/Web/CSS/overflow-wrap
- MDN, `text-wrap-style` (`balance` up to 6 lines in Chromium, 10 in
  Firefox; `pretty` costs performance):
  https://developer.mozilla.org/en-US/docs/Web/CSS/text-wrap-style
- MDN browser-compat-data, `text-wrap` (`pretty`: Chrome 117, Safari 26,
  Firefox no): https://github.com/mdn/browser-compat-data/blob/main/css/properties/text-wrap.json

## Spacing and punctuation (step 7)

- JLREQ §3.2.6, a quarter em between Japanese and Western characters:
  https://www.w3.org/TR/jlreq/
- MDN, `text-autospace` (values; `insert` is the default behavior):
  https://developer.mozilla.org/en-US/docs/Web/CSS/text-autospace
- MDN browser-compat-data, `text-autospace` (Chrome 140, Firefox 145,
  Safari 18.4; all start at `no-autospace`):
  https://github.com/mdn/browser-compat-data/blob/main/css/properties/text-autospace.json
- CSS WG issue 12386, initial value of `text-autospace` (resolved to keep
  `normal`, December 2025): https://github.com/w3c/csswg-drafts/issues/12386
- MDN, `text-spacing-trim` (values; needs `halt` or `chws`):
  https://developer.mozilla.org/en-US/docs/Web/CSS/text-spacing-trim
- MDN browser-compat-data, `text-spacing-trim` (Chrome 123 only):
  https://github.com/mdn/browser-compat-data/blob/main/css/properties/text-spacing-trim.json
- MDN browser-compat-data, `hanging-punctuation` (Safari only):
  https://github.com/mdn/browser-compat-data/blob/main/css/properties/hanging-punctuation.json

## Emphasis and decoration (step 8)

- JLREQ §3.3, emphasis dots and the other Japanese ways to emphasize; the
  bullet for horizontal and sesame for vertical text: https://www.w3.org/TR/jlreq/
- CSS Text Decoration 3 (`text-emphasis-style` shapes; the
  `text-underline-position: under right` example for Japanese; CJK underline
  metrics): https://www.w3.org/TR/css-text-decor-3/
- CSS WG discussion of synthesized oblique for CJK ("the notion of italics
  doesn't exist within CJK text historically"):
  https://lists.w3.org/Archives/Public/www-style/2013Feb/0148.html

## Truncation and counting (step 9)

- MDN browser-compat-data, `line-clamp` (only `-webkit-line-clamp` ships):
  https://github.com/mdn/browser-compat-data/blob/main/css/properties/line-clamp.json
- MDN, `maxlength` (measured in UTF-16 code units):
  https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/maxlength
- MDN browser-compat-data, `Intl.Segmenter` (Chrome 87, Firefox 125,
  Safari 14.1).
- Unicode UAX #11, East Asian Width: https://www.unicode.org/reports/tr11/

## Intl and sorting (steps 11 and 12)

- All outputs were run in Node 26.14 (ICU 79.1).
