---
name: unv-design/targeted-focus-review
description: A focused UI review fixes a keyboard visibility issue within the existing design.
tags: [quality]
plugins: ["../../../skills/unv-design"]
max_turns: 6
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Review this CSS from our existing settings page. The keyboard focus ring
disappeared on the Save button. What is the smallest fix? Our design system
already provides a visible --focus-ring color.

```css
.save { color: var(--text); background: var(--surface); }
.save:focus { outline: none; }
.save:hover { background: var(--hover); }
```
