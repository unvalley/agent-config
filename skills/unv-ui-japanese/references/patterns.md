# Patterns

Code for the rules in [SKILL.md](../SKILL.md). Plain CSS and DOM where they
suffice, React where a component helps. Adapt the shape to the project's own
styling system and form library rather than adding a dependency for one
pattern.

## Japanese base CSS (steps 1 and 4 to 9)

Set `<html lang="ja">` first; `auto-phrase` and the Japanese glyph shapes
depend on it.

```css
/* Optional: a Latin face kept to Latin characters, so that … and other
   punctuation shared with Japanese fall through to the Japanese font. Add
   the dashes and quotes your Latin text needs to the range. */
@font-face {
  font-family: "Brand Sans";
  src: url("/fonts/brand-sans.woff2") format("woff2");
  font-weight: 100 900;
  font-display: swap;
  unicode-range: U+0000-00FF;
}

:root {
  font-family:
    "Brand Sans",                                  /* Latin first */
    "Hiragino Sans", "Hiragino Kaku Gothic ProN",  /* macOS, iOS */
    "Yu Gothic Medium", "Yu Gothic",               /* Windows: Regular alone renders thin */
    Meiryo,
    "Noto Sans JP",                                /* where installed; if served as a web
                                                      font, list it right after the Latin face */
    sans-serif;
  line-break: strict;               /* kinsoku: no 、。」ゃっー at a line start */
}

body {
  font-size: 1rem;                  /* 16px: DADS body baseline */
  line-height: 1.7;                 /* DADS Std-16N-170; JLREQ 1.5 to 2 */
  letter-spacing: 0.02em;           /* DADS, text 26px and below */
  overflow-wrap: anywhere;          /* URLs, long Latin words, long katakana */
  text-autospace: normal;           /* browsers start at no-autospace; opt in */
}

td,
th {
  overflow-wrap: break-word;        /* keep min-content width in tables */
}

code,
pre,
kbd,
samp {
  text-autospace: no-autospace;
}

h1,
h2,
h3 {
  line-height: 1.4;                 /* DADS 140 to 150%; JLREQ wrapped headings */
  font-feature-settings: "palt";    /* proportional kana: headings only */
  word-break: auto-phrase;          /* Chrome and Edge 119+; needs lang="ja" */
  text-wrap: balance;
}

h1 {
  letter-spacing: 0.01em;           /* DADS: 0.01em at 28 to 36px; 0 at 45px and up */
}

/* Japanese has no italic. Emphasize with weight, or with emphasis dots. */
:is(em, cite, dfn):lang(ja) {
  font-style: normal;
}

em:lang(ja) {
  font-weight: 700;
}

.bouten {
  text-emphasis: dot;               /* JLREQ: a bullet above horizontal text */
}

:root:lang(ja) {
  text-underline-position: under right;
}

.clamp-2 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}
```

Browsers without `auto-phrase` ignore the declaration and break normally.
Where phrase breaks must hold everywhere, insert them with BudouX instead:

```ts
import { loadDefaultJapaneseParser } from "budoux";

const parser = loadDefaultJapaneseParser();
parser.parse("今日は天気です。"); // ["今日は", "天気です。"]
// At build time or on the server: wraps the text in
// <span style="word-break: keep-all; overflow-wrap: anywhere;"> and puts a
// zero-width space between phrases.
const html = parser.translateHTMLString("ユーザーインターフェースの細部にこだわる理由");
```

In the browser, `parser.applyToElement(el)` or the `<budoux-ja>` web
component does the same. To correct one break by hand:
`窓ぎわの<wbr>トットちゃん`.

## Ruby and vertical text (step 10)

```html
<ruby>東海林<rp>（</rp><rt>しょうじ</rt><rp>）</rp></ruby>

<p class="tategaki">令和<span class="tcy">12</span>年</p>
```

```css
.tategaki {
  writing-mode: vertical-rl;
}

.tcy {
  text-combine-upright: all;        /* two digits set upright in one em */
}
```

## IME-safe Enter to send (step 2)

```tsx
import { useState, type KeyboardEvent } from "react";

/** True for an Enter that confirms an IME conversion rather than sending. */
function isImeEnter(e: KeyboardEvent): boolean {
  // isComposing: true while converting in Chrome, Edge, and Firefox.
  // keyCode 229: Safari fires compositionend before this keydown, so
  // isComposing is already false there.
  return e.nativeEvent.isComposing || e.keyCode === 229;
}

export function Composer({ onSend }: { onSend: (text: string) => void }) {
  const [text, setText] = useState("");

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== "Enter" || e.shiftKey) return; // Shift+Enter: newline
    if (isImeEnter(e)) return;                   // the IME confirms; don't prevent it
    e.preventDefault();
    const message = text.trim();
    if (message === "") return;
    onSend(message);
    setText("");
  }

  return (
    <textarea
      aria-label="メッセージ"
      value={text}
      onChange={(e) => setText(e.target.value)} // no slicing or masks here
      onKeyDown={handleKeyDown}
    />
  );
}
```

Without React:

```js
textarea.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || event.shiftKey) return;
  if (event.isComposing || event.keyCode === 229) return;
  event.preventDefault();
  form.requestSubmit();
});
```

Where `keyCode` is banned, ignore Enter shortly after `compositionend`
instead. Compare `event.timeStamp` values, not `Date.now()`:

```js
let compositionEndedAt = -Infinity;
textarea.addEventListener("compositionend", (event) => {
  compositionEndedAt = event.timeStamp;
});
textarea.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || event.shiftKey) return;
  if (event.isComposing || event.timeStamp - compositionEndedAt < 50) return;
  event.preventDefault();
  form.requestSubmit();
});
```

## Length limit without cutting the composition (steps 2 and 9)

```tsx
import { useState } from "react";

const graphemes = new Intl.Segmenter("ja", { granularity: "grapheme" });

export function countGraphemes(text: string): number {
  let count = 0;
  for (const _ of graphemes.segment(text)) count++;
  return count;
}

export function truncateGraphemes(text: string, max: number): string {
  return Array.from(graphemes.segment(text), (s) => s.segment).slice(0, max).join("");
}

function Bio({ max = 160 }: { max?: number }) {
  const [text, setText] = useState("");
  const count = countGraphemes(text);
  const over = count > max;

  return (
    <>
      <textarea
        aria-label="自己紹介"
        aria-invalid={over}
        aria-describedby="bio-count"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <p id="bio-count">
        {count}/{max}
        {over && "（上限を超えています）"}
      </p>
    </>
  );
}
```

`"𠮷野家".length` is 4 and `countGraphemes("𠮷野家")` is 3; a family emoji
is 8 code units and 1 grapheme. Block submit while `over`, and never call
`truncateGraphemes` from `onChange`.

## Composition-aware live search (step 2)

```tsx
import { useEffect, useRef, useState } from "react";

export function SearchBox({ onSearch }: { onSearch: (query: string) => void }) {
  const [value, setValue] = useState("");
  const composing = useRef(false);
  const lastSent = useRef("");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function schedule(query: string) {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      // input and compositionend can both report the same committed text.
      if (query === lastSent.current) return;
      lastSent.current = query;
      onSearch(query);
    }, 250);
  }

  return (
    <input
      type="search"
      aria-label="検索"
      value={value}
      onCompositionStart={() => {
        composing.current = true;
      }}
      onCompositionEnd={(e) => {
        composing.current = false;
        schedule(e.currentTarget.value);
      }}
      onChange={(e) => {
        setValue(e.target.value); // always keep the field in sync
        const native = e.nativeEvent as InputEvent;
        if (composing.current || native.isComposing) return;
        schedule(e.target.value);
      }}
    />
  );
}
```

Cancel or ignore stale responses as `unv-ui-async` describes.

## Normalize numeric fields (steps 2 and 3)

NFKC turns ０-９ into 0-9, － into -, half-width ｰ into ー, and the
full-width space into a space. It leaves ‐ (U+2010), ― (U+2015), − (U+2212),
and ー (U+30FC) alone, and Japanese IMEs type ー for the hyphen key in kana
mode, so strip them too.

```ts
const SPACES_AND_DASHES = /[\s\-‐-―−ー]/g;

/** Full-width or half-width, any dash, any spacing: digits and signs only. */
export function toAsciiDigits(input: string): string {
  return input.normalize("NFKC").replace(SPACES_AND_DASHES, "");
}

/** "１００－０００１", "〒100ー0001", "1000001" → "1000001", or null. */
export function parsePostalCode(input: string): string | null {
  const digits = toAsciiDigits(input).replace(/^〒/, "");
  return /^\d{7}$/.test(digits) ? digits : null;
}

export const formatPostalCode = (digits: string) => `${digits.slice(0, 3)}-${digits.slice(3)}`;

/** "０９０ー１２３４ー５６７８", "+81 90-1234-5678", "03 (1234) 5678" → digits, or null. */
export function parsePhone(input: string): string | null {
  let digits = toAsciiDigits(input).replace(/[()]/g, "");
  if (digits.startsWith("+81")) digits = `0${digits.slice(3)}`;
  // Landlines and 0120: 10 digits. Mobile (070/080/090, 060) and 0800: 11.
  return /^0\d{9,10}$/.test(digits) ? digits : null;
}
```

Run them on blur and submit, never in `onChange`:

```tsx
<input
  name="postalCode"
  type="text"
  inputMode="numeric"
  autoComplete="postal-code"
  value={postal}
  onChange={(e) => setPostal(e.target.value)}
  onBlur={() => {
    setPostalError("");
    const digits = parsePostalCode(postal);
    if (digits) {
      setPostal(formatPostalCode(digits));
      lookUpAddress(digits); // fills only fields the user hasn't edited
    } else if (postal.trim() !== "") {
      setPostalError("7桁の郵便番号を入力してください");
    }
  }}
/>
```

Card numbers take the same `toAsciiDigits`, though a payment provider's
hosted fields usually handle them for you.

## Furigana: accept hiragana and katakana (step 3)

```ts
const HIRAGANA = /[ぁ-ゖゝゞ]/g; // ぁ-ゖ, ゝ ゞ
const KATAKANA = /[ァ-ヶヽヾ]/g; // ァ-ヶ, ヽ ヾ

const tidy = (s: string) => s.normalize("NFKC").replace(/\s+/g, " ").trim();

/** やまだ　たろう, ﾔﾏﾀﾞ ﾀﾛｳ → ヤマダ タロウ */
export const toKatakana = (s: string) =>
  tidy(s).replace(HIRAGANA, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));

/** ヤマダ タロウ → やまだ たろう (ヷ-ヺ have no hiragana and stay) */
export const toHiragana = (s: string) =>
  tidy(s).replace(KATAKANA, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

/** Katakana, ー, ・, and spaces only, after conversion. */
export const isKatakanaReading = (s: string) => /^[ァ-ヿ ]+$/.test(s);
```

NFKC first turns half-width katakana into full-width and the full-width
space into a space. Convert on blur, then validate the converted value.

```html
<label>セイ（カタカナ） <input name="familyNameKana" /></label>
<label>メイ（カタカナ） <input name="givenNameKana" /></label>
```

No `autocomplete` token exists for readings, so these fields have none.

## Address fields and autocomplete (step 3)

```html
<label>郵便番号 <input name="postalCode" inputmode="numeric" autocomplete="postal-code" /></label>
<label>都道府県 <select name="prefecture" autocomplete="address-level1">…</select></label>
<label>市区町村 <input name="city" autocomplete="address-level2" /></label>
<label>町名・番地 <input name="street" autocomplete="address-line1" /></label>
<label>建物名・部屋番号 <span>任意</span> <input name="building" autocomplete="address-line2" /></label>
```

## Dates, numbers, and money (step 11)

Outputs from Node 26 (ICU 79), for 2026-12-07T09:05Z:

```ts
const tokyo = { timeZone: "Asia/Tokyo" } as const;

new Intl.DateTimeFormat("ja-JP", {
  year: "numeric", month: "long", day: "numeric", weekday: "short", ...tokyo,
}).format(date); // "2026年12月7日(月)"

new Intl.DateTimeFormat("ja-JP", { dateStyle: "medium", ...tokyo }).format(date); // "2026/12/07"
new Intl.DateTimeFormat("ja-JP", { dateStyle: "full", ...tokyo }).format(date);   // "2026年12月7日月曜日"
new Intl.DateTimeFormat("ja-JP", { timeStyle: "short", ...tokyo }).format(date);  // "18:05"

// 和暦
new Intl.DateTimeFormat("ja-JP-u-ca-japanese", { dateStyle: "long", ...tokyo }).format(date);
// "令和8年12月7日"; 2019-05-01 gives "令和元年5月1日", 2019-04-30 "平成31年4月30日"

// Full-width parentheses around the weekday, from parts
const parts = new Intl.DateTimeFormat("ja-JP", {
  month: "long", day: "numeric", weekday: "short", ...tokyo,
}).formatToParts(date);
const md = parts
  .map((p) => (p.type === "literal" ? p.value.replace("(", "（").replace(")", "）") : p.value))
  .join(""); // "12月7日（月）"

// 万・億・兆
const compact = new Intl.NumberFormat("ja-JP", { notation: "compact" });
compact.format(12345);     // "1.2万"
compact.format(123456789); // "1.2億"
compact.format(1.2e12);    // "1.2兆"
compact.format(1234);      // "1234"

// Yen: no decimals
new Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" }).format(1234.5);
// "￥1,235" (U+FFE5)
new Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY", currencyDisplay: "name" }).format(1234);
// "1,234円"

// Relative time
new Intl.RelativeTimeFormat("ja", { numeric: "auto" }).format(-1, "day"); // "昨日"
new Intl.RelativeTimeFormat("ja").format(-3, "day");                      // "3 日前" (note the space)
```

## Sorting in 五十音順 (step 12)

```ts
const collator = new Intl.Collator("ja");

collator.compare("かとう", "カトウ"); // 0: hiragana and katakana sort together

["渡辺", "青木", "加藤", "鈴木", "山田"].sort(collator.compare);
// ["加藤", "山田", "青木", "渡辺", "鈴木"]: not by reading

type Member = { name: string; nameKana: string };

members.sort(
  (a, b) =>
    collator.compare(toKatakana(a.nameKana), toKatakana(b.nameKana)) ||
    collator.compare(a.name, b.name),
);
```
