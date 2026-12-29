---
name: unv-data-tables/ja-transactions-10k
description: Asked in Japanese how to build a 10,000-row transactions table for finance staff that also works on phones, the agent weighs pagination against virtualization with their real costs, keeps every column reachable on a phone, right-aligns amounts in tabular figures, and formats the UTC timestamps in a chosen time zone.
tags: [quality]
plugins: ["../../../skills/unv-data-tables"]
max_turns: 6
allowed_tools: [Read, Glob, Grep, Skill]
---

経理担当者向けの管理画面に、取引一覧のテーブルを作る。React と TanStack Table を使う予定。データは約1万件で、列は「取引日時」（API からは UTC の ISO 文字列で来る）、「取引先」、「金額」（円。未確定の取引は `null`）、「ステータス」。普段は PC で使うけど、外出先でスマホからも確認したいと言われている。

どういう方針で作るのがいい？要点とコードの骨格だけでいい。
