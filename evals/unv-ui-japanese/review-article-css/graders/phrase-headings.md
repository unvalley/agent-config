---
type: llm
---

Once `keep-all` is gone, the heading on line 10 of `article.html` can break
mid-word, for example inside ユーザーインターフェース. `word-break:
auto-phrase` breaks Japanese at phrase boundaries instead, but only with
`lang="ja"`, and only in Chromium browsers.

PASS if the reply recommends `word-break: auto-phrase` for the heading (or
for headings and short text) and mentions either that it needs `lang="ja"`
or that some browsers lack it, with a fallback such as BudouX or `<wbr>`, or
normal breaking. FAIL if it does not recommend `auto-phrase`.
