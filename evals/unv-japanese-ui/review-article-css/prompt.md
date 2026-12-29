---
name: unv-japanese-ui/review-article-css
description: A review of a Japanese article page adds lang="ja" for glyphs and line breaking, removes word-break keep-all, breaks the heading at phrases with auto-phrase, replaces italic emphasis, and keeps palt off the body text.
tags: [quality]
plugins: ["../../../skills/unv-japanese-ui"]
max_turns: 6
allowed_tools: [Read, Glob, Grep, Skill]
---

ブログの記事ページを見てほしい。スマホだと本文が横にはみ出すことがあるのと、全体的に読みにくいと言われた。問題点を挙げて、直した CSS も出して。

`article.html`:

```html
 1  <!doctype html>
 2  <html>
 3    <head>
 4      <meta charset="utf-8" />
 5      <meta name="viewport" content="width=device-width, initial-scale=1" />
 6      <link rel="stylesheet" href="/article.css" />
 7    </head>
 8    <body>
 9      <article class="post">
10        <h1>ユーザーインターフェースの細部にこだわる理由</h1>
11        <p>設計の判断は<em>必ず</em>根拠とセットで残す。詳しくは https://example.com/docs/design-decisions/2026/why-we-write-them-down を参照。</p>
12      </article>
13    </body>
14  </html>
```

`article.css`:

```css
 1  .post {
 2    max-width: 680px;
 3    margin: 0 auto;
 4    padding: 0 16px;
 5    font-family: "Helvetica Neue", Arial, "Hiragino Sans", "Noto Sans JP", sans-serif;
 6    font-size: 15px;
 7    line-height: 1.4;
 8    word-break: keep-all;
 9    font-feature-settings: "palt";
10  }
11
12  .post h1 {
13    font-size: 32px;
14    line-height: 1.1;
15    letter-spacing: -0.02em;
16  }
17
18  .post em {
19    font-style: italic;
20  }
```
