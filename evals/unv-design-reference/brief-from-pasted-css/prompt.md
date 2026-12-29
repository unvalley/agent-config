---
name: unv-design-reference/brief-from-pasted-css
description: From a reference's pasted markup and CSS, the agent records the real typefaces, hex palette, and spacing scale in DESIGN.md before building, flags the commercial face, and leaves the SVG wordmark and copy behind.
tags: [quality]
plugins: ["../../../skills/unv-design-reference"]
max_turns: 30
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

ノートアプリ Fieldnote のランディングページのヒーローを `index.html` で作ってほしい。雰囲気は下のサイトに寄せたい。ネットワークは使えないので、そのサイトの HTML と CSS を貼っておく。最後に、何を基準にどう決めたかを短く教えて。

参照: https://halden.example/

```html
<header class="site-header">
  <a href="/" class="wordmark">
    <svg viewBox="0 0 120 24" role="img" aria-label="Halden">
      <path d="M2 2h4v8h8V2h4v20h-4v-8H6v8H2zM24 22l7-20h4l7 20h-4l-1.6-5h-6.8L28 22zm6.6-9h4.8L33 6z"/>
    </svg>
  </a>
  <nav><a href="/shop">Shop</a><a href="/journal">Journal</a></nav>
</header>
<main>
  <section class="hero">
    <h1>Objects for slow mornings</h1>
    <p class="lede">Ceramics and linen made in small runs, in a studio by the sea.</p>
    <a class="button" href="/shop">Shop the collection</a>
  </section>
</main>
```

```css
@font-face { font-family: "GT Sectra Display"; src: url(/fonts/GT-Sectra-Display-Regular.woff2) format("woff2"); font-weight: 400; }
@font-face { font-family: "IBM Plex Sans"; src: url(/fonts/IBMPlexSans-Regular.woff2) format("woff2"); font-weight: 400; }
@font-face { font-family: "IBM Plex Sans"; src: url(/fonts/IBMPlexSans-Medium.woff2) format("woff2"); font-weight: 500; }

:root {
  --ink: #1c1b19;
  --paper: #f4efe6;
  --muted: #7a7266;
  --accent: #b5532c;
  --rule: #d9d0c1;
  --space-1: 4px; --space-2: 8px; --space-3: 16px; --space-4: 24px;
  --space-5: 40px; --space-6: 64px; --space-7: 104px;
}

body { margin: 0; font: 400 17px/1.6 "IBM Plex Sans", system-ui, sans-serif; color: var(--ink); background: var(--paper); }
h1 { font: 400 clamp(48px, 7vw, 96px)/1.02 "GT Sectra Display", Georgia, serif; letter-spacing: -0.01em; margin: 0; }
.site-header { display: flex; justify-content: space-between; align-items: center; padding: var(--space-4) var(--space-5); border-bottom: 1px solid var(--rule); }
.site-header nav { display: flex; gap: var(--space-4); font-weight: 500; }
.wordmark svg { height: 24px; fill: var(--ink); }
.hero { display: grid; grid-template-columns: repeat(12, 1fr); column-gap: var(--space-4); row-gap: var(--space-5); padding: var(--space-7) var(--space-5); }
.hero h1 { grid-column: 3 / span 8; }
.lede { grid-column: 3 / span 5; max-width: 34ch; color: var(--muted); }
.button { grid-column: 3 / span 3; justify-self: start; padding: var(--space-3) var(--space-4); background: var(--ink); color: var(--paper); border-radius: 0; text-decoration: none; font-weight: 500; }
.button:hover { background: var(--accent); }
```
