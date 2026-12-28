---
name: unvalley-explainer/document-keeps-facts
description: A design doc becomes a page that keeps its numbers and hedges, and says which example figures were made up.
tags: [quality]
plugins: ["../../../skills/unvalley-explainer"]
max_turns: 60
timeout_seconds: 1200
allowed_tools: [Read, Glob, Grep, Skill, Bash, Write, Edit]
---

design-doc.md（作業フォルダにあります）を、このプロジェクトを知らないエンジニアにも分かるように、図つきの解説ページ（HTML）にして。
