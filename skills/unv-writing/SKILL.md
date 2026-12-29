---
name: unv-writing
description: Draft Japanese prose from notes and rewrite or copyedit Japanese and English prose. Use for blog posts, essays, documentation, product copy, personal writing, or fiction when the user asks to polish, simplify, tighten, remove formulaic phrasing, or match a writing sample. Preserve the author's voice, claims, citations, links, and structure. For commit messages use unv-git-commits first. For PR titles and descriptions use unv-github-pull-request first.
---

# Writing

## Choose the language and task

Follow the requested output language. Otherwise keep the language of each
passage, even if the instructions are in another language. For bilingual
copy, edit each version in place. Translate only when asked.

Read the guide for the prose you are writing or editing.

- [Japanese](references/japanese.md) covers drafting from notes, editing,
  and the default style of unvalley.me/blog.
- [English](references/english.md) covers rewriting and copyediting,
  including genre, rhythm, punctuation, and fiction.

Follow explicit instructions first, then supplied samples and style guides,
then the source's genre, audience, terminology, and voice. Use the language
guide's defaults only for choices those leave open.

For commit messages, ground the content in the staged diff with
`unv-git-commits`. For PR titles and descriptions, use
`unv-github-pull-request` to establish the changes and template first.

## Edit to the requested depth

- For a copyedit, fix grammar, ambiguity, redundancy, and flow with the
  smallest useful changes. For a rewrite, reorganize where it helps.
- Preserve names, numbers, dates, quotations, citations, links, and
  technical terms. Keep the scope, strength, source, chronology, causality,
  and negation of every claim. Separate observations, opinions, and guesses.
- Keep the author's concrete details, humor, deliberate hesitation, and
  judgments. Cut empty praise, stock introductions, and conclusions that
  add nothing. Do not invent a lesson to replace a deleted sentence.
- Never invent facts, sources, motives, or implementation details. Check
  claims when asked to verify them. Distinguish verified facts from
  interpretation and unresolved questions.
- In Markdown, HTML, or MDX, preserve frontmatter, code, tables, structural
  markup, identifiers, and link targets. Change headings, list structure,
  and link text only as the brief requires.

## Check and deliver

Compare the result with the original or notes for missing claims, changed
qualifiers, invented details, broken links, and formatting changes. In
bilingual material, check shared facts across both versions without silently
resolving differences in the sources.

For pasted prose, return only the revised text unless the user requests
commentary or alternatives. For a file edit, report the path, scope, and
checks without pasting the entire file unless requested.
