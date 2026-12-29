# Parts

The markup that the stylesheet in `assets/page.html` styles. Copy a part, keep
its class names, and change the words. Everything here works in both themes,
on a phone and with a keyboard as it is, so add your own CSS only for a
drawing these cannot make, in a `<style>` before that figure.

- [Text](#text)
- [Figure](#figure)
- [Inside a figure](#inside-a-figure): lanes, bars, cells, flow, SVG
- [Controls](#controls)
- [An experiment's script](#an-experiments-script)
- [Colour](#colour)

## Text

The content starts with the header, which holds the title and nothing else.
The text names the source, with its version or date, where it first draws on
it. A source without a URL is named by its file or title, without a link.

```html
<header>
  <h1>TCPの輻輳制御</h1>
</header>
<p>TCPは、網が混んでくると送る量を自分で減らします。このページは、その決まりを定めた<a href="https://www.rfc-editor.org/rfc/rfc5681">RFC 5681</a>（2009年9月）を解説します。</p>
```

`h2` names a section and draws its own hairline; give it an `id` if something
links to it.
`h3` names a point inside a section, its text right below. Plain `p`, `ul`,
`ol`, `strong`, `em`, `a` and `code` need no classes.

A formula, a definition quoted from the source, or the question set:

```html
<blockquote><p>送ってよい量 = min(cwnd, rwnd)</p></blockquote>
```

Code. `<mark>` is for the part the text talks about, `<i>` for a comment;
there is no other highlighting. Escape `<`, `>` and `&`.

```html
<pre><code>if (acked) {
  <mark>cwnd += mss;</mark> <i>// 1往復で2倍になる</i>
}</code></pre>
```

Ways of doing one thing, side by side. Two or three columns after the name.
On a phone each row becomes a block with the headings beside the cells.

```html
<table>
  <thead>
    <tr><td></td><th scope="col">増え方</th><th scope="col">終わるとき</th></tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">スロースタート</th>
      <td>1往復ごとに2倍</td>
      <td>しきい値に届くか、パケットが失われたとき</td>
    </tr>
    <tr>
      <th scope="row">輻輳回避</th>
      <td>1往復ごとに1つ</td>
      <td>パケットが失われたとき</td>
    </tr>
  </tbody>
</table>
```

Conditions, cases, options or things to check, a sentence each. Items that
have a name start with it in `strong`; steps in order are an `ol`.

```html
<p>送る量を減らすのは、次のどちらかが起きたときです。</p>
<ul>
  <li><strong>タイムアウト</strong>：確認応答が時間内に届かない。</li>
  <li><strong>重複した確認応答</strong>：同じ番号の応答が3つ続けて届く。</li>
</ul>
```

Names with a few words each: the parts of a thing, terms, what a document
contains.

```html
<ul class="rows">
  <li><span>cwnd</span><span>送る側が、網の混み具合から決める上限</span></li>
  <li><span>rwnd</span><span>受ける側が知らせてくる、空きの大きさ</span></li>
</ul>
```

A question worth thinking about before the answer, or detail that would
interrupt the text:

```html
<details>
  <summary>パケットが失われていないのに遅くなるのはなぜですか</summary>
  <div class="answer">
    <p>受ける側の空きが先に尽きることがあります。</p>
  </div>
</details>
```

A sum or a term with a space in it, such as `6.4 ÷ 0.5 = 12.8` or
`202 Accepted`, can break across lines in Japanese text. Write its spaces as
`&nbsp;`.

A note. In Japanese it starts with ※.

```html
<p class="note">※ 図の数値は、説明のために作ったものです。</p>
```

## Figure

A white surface with a small grey name, what it shows, and a caption of one
or two lines. Leave out `.strip` when nothing can be changed.

```html
<figure>
  <div class="surface">
    <div class="stage">
      <p class="label">1往復ごとに送れる量</p>
      <!-- lanes, bars, cells, flow or an SVG -->
      <dl class="stats">
        <div><dt>送れる量</dt><dd>16個</dd></div>
        <div><dt>失われた数</dt><dd class="bad">1個</dd></div>
      </dl>
    </div>
  </div>
  <figcaption>しきい値までは倍々に増え、そのあとは1つずつ増えます。</figcaption>
</figure>
```

`dl.stats` holds two to four figures, each a short label over a value.

A picture from the source stands without a surface. Its file goes into the
page as a data URI.

```html
<figure>
  <img src="data:image/png;base64,…" alt="送信側と受信側の間を、パケットと確認応答が行き来する図">
  <figcaption>RFC 5681の状態遷移。</figcaption>
</figure>
```

## Inside a figure

**Lanes**: things that happen over one scale, a row for each party. `--x` is
the place and `--w` the length, as shares of the track from 0 to 1. A row may
end in `<b>` with its figure.

```html
<div class="lanes">
  <div><span>送信側</span><div class="track"><i class="dot" style="--x: 0"></i><i class="dot" style="--x: 0.4"></i></div><b>2個</b></div>
  <div><span>回線</span><div class="track"><i class="span soft" style="--x: 0; --w: 0.2"></i><i class="span bad" style="--x: 0.4; --w: 0.1"></i></div><b class="bad">1個</b></div>
  <div><span>受信側</span><div class="track"><i class="dot mark" style="--x: 0.2"></i><i class="dot open" style="--x: 0.6"></i></div><b>1個</b></div>
  <div class="axis" aria-hidden="true"><span></span><div class="track"><span style="--x: 0">0 ms</span><span style="--x: 0.5">50 ms</span><span style="--x: 1">100 ms</span></div></div>
</div>
```

`.open` is for what was planned, refused or never arrived.

A screen reader gets nothing from the marks. Give lanes that stand still
`role="img"` and an `aria-label` that tells what happens; for lanes that a
control changes, the stats and the live caption have to say it.

**Before and after**: one `.surface` with two `.stage`, each with its own
`.label` and the same kind of part. Give both the same scale, and the same
longest row name, or the tracks will not line up.

**Bars**: lengths to compare. `--v` is a share of the longest, from 0 to 1.
If the scale is logarithmic, the label says so. A figure that is estimated
says so in its row's name, and may take `mark` when the rest are measured.

```html
<ul class="bars">
  <li><span>メモリから読む</span><i style="--v: 0.025"></i><b>0.25 ms</b></li>
  <li><span>SSDから読む</span><i style="--v: 0.1"></i><b>1 ms</b></li>
  <li><span>回線から読む</span><i class="mark" style="--v: 1"></i><b>10 ms</b></li>
</ul>
```

**Cells**: many of one thing, so that a share can be counted by eye.
`--columns` is how many stand in a row.

```html
<div class="cells" style="--columns: 20" role="img" aria-label="20個のうち3個が使用中、1個が失敗">
  <i class="on"></i><i class="on"></i><i class="on"></i><i class="bad"></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i class="open"></i>
</div>
```

**Flow**: two to four steps or parts in a line. It runs downwards on a phone.
`class="mark"` on one `li` points at the one the text is about.

```html
<ol class="flow">
  <li><b>ブラウザ</b>名前を引き、接続する</li>
  <li class="mark"><b>CDN</b>写しがあれば、ここで返す</li>
  <li><b>サーバー</b>なければ作って返す</li>
</ol>
```

**SVG**: for what the others cannot show, such as branches, loops, trees,
graphs and layouts. Colour comes from classes alone: `box`, `fill` (ink),
`on-fill` (text on ink), `wire`, `wire dashed`, `sub` (small grey text),
`num` (mono). Set `max-width` to the width of the `viewBox`, so 12px text
stays 12px. On a phone a figure is about 300px wide inside: draw within 300,
or draw it twice, with `class="diagram wide"` and `class="diagram narrow"`.

```html
<svg class="diagram" viewBox="0 0 300 120" style="max-width: 300px" role="img" aria-label="アプリはまずキャッシュを見て、なければデータベースから読む">
  <defs>
    <marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path class="wire" d="M1 1 7 4 1 7"/>
    </marker>
  </defs>
  <rect class="fill" x="0.5" y="42" width="72" height="36" rx="6"/>
  <text class="on-fill" x="36.5" y="64" text-anchor="middle">アプリ</text>
  <rect class="box" x="200" y="8" width="99" height="36" rx="6"/>
  <text x="249.5" y="30" text-anchor="middle">キャッシュ</text>
  <rect class="box" x="200" y="76" width="99" height="36" rx="6"/>
  <text x="249.5" y="98" text-anchor="middle">データベース</text>
  <path class="wire" d="M73 52 194 26" marker-end="url(#arrow)"/>
  <path class="wire dashed" d="M73 68 194 94" marker-end="url(#arrow)"/>
  <text class="sub" x="128" y="28" text-anchor="middle">まず見る</text>
  <text class="sub" x="128" y="100" text-anchor="middle">なければ</text>
</svg>
```

Text in an SVG does not wrap and Japanese is about as wide as it is tall
(12px each), so count the characters against the box.

## Controls

They go in `.strip`, after `.stage` in the same `.surface`. All are native
inputs, so the script reads `value` and `checked` and listens to `input`.

```html
<div class="strip">
  <label class="slider">
    <span>往復の時間 <output>100 ms</output></span>
    <input type="range" min="10" max="300" step="10" value="100">
  </label>
  <fieldset class="choice">
    <legend>失われたとき</legend>
    <div>
      <label><input type="radio" name="loss" value="half" checked>半分にする</label>
      <label><input type="radio" name="loss" value="one">1に戻す</label>
    </div>
  </fieldset>
  <label class="switch"><input type="checkbox" role="switch">1つ失う</label>
  <button class="action" type="button">最初から</button>
</div>
```

The slider picks an amount, the choice one of two to four ways, the switch
turns one thing on, and the button does something once.

## An experiment's script

`assets/example.html` is a whole page with one. Put the script last in the
content, as a `<script type="module">`, in three parts:

1. **The model**: pure functions from the settings to what happens. No
   randomness without a fixed seed, so a reader can go back to a setting and
   see the same thing.
2. **The drawing**: one `draw()` that reads every control and writes the
   whole figure, the stats and the caption.
3. `addEventListener("input", draw)` on each control, and one `draw()` to
   start.

The caption of an experiment is `<figcaption aria-live="polite">`, which puts
a dot before it. `draw()` writes what the figure shows now, with its figures,
not what the setting does in general. Give it the class `ok`, `warn` or `bad`
to colour the dot when the state is good, close or failing.

The first state is the one that shows the point, and the text around the
figure makes sense to someone who never touches it.

Check the model by hand or with a few lines of script before writing about it:
every number in the text has to come out of it.

## Colour

Marks are ink, boxes and wires grey. A tone is a class on the mark, the
stat, the row or the caption, and only where it means something.

| Class | Means |
| --- | --- |
| none | what the figure is about |
| `soft` | there, but not the point |
| `mark` | the one thing to look at |
| `ok`, `warn`, `bad` | worked, close or waiting, failed |

Ink is black on light and white on dark, and the greys turn over as well. So
the text never calls a mark black, white, 黒 or 白: it names the row, or the
tone when there is one (blue, green, amber, red).

Never tell things apart by colour alone: the row's name, the caption or an
outline says it too. For CSS of your own, use the tokens at the top of
the stylesheet (`--ink`, `--muted`, `--rule`, `--surface`, `--well` and the
rest), which have a value for each theme.
