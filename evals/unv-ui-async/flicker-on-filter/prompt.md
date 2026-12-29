---
name: unv-ui-async/flicker-on-filter
description: Asked why a result list flickers on every filter change, the agent keeps the old results on screen while refetching, delays the indicator and holds it once shown, and keeps skeletons for the first load.
tags: [quality]
plugins: ["../../../skills/unv-ui-async"]
max_turns: 6
allowed_tools: [Read, Glob, Grep, Skill]
---

検索ページでフィルタを切り替えるたびに、結果一覧が一瞬スピナーに置き換わってチカチカする。API はだいたい 150〜400ms で返ってくる。React と TanStack Query を使ってる。どう見せるのがいい？コードは要点だけでいい。
