---
name: unv-design
description: Design, implement, and review UI and UX for websites, landing pages, apps, and components. Use for CSS or Tailwind changes, visual polish, layout, typography, hierarchy, accessibility, and interaction states. For new visual directions, redesigns, or reference-led builds, extract concrete decisions from reference designs and prepare a DESIGN.md brief.
---

# Interface design

Start with the user's goal, supplied references, existing components, tokens,
and any project design system or `DESIGN.md`. Respect explicit constraints
and keep existing conventions where the request leaves them in place.

## Choose the scope

- **Review or targeted change.** Read [Design principles](references/principles.md).
  Review the supplied UI or make the requested fix within the existing
  design. Skip reference sourcing and leave `DESIGN.md` alone unless asked.
  For a review, report findings without editing files.
- **New screen with an established direction.** Reuse the project's
  components and apply the [principles](references/principles.md). A new
  screen alone does not require a new design brief.
- **New direction, redesign, or reference-led build.** Follow
  [Reference research](references/research.md) for the open decisions.
  Use supplied HTML and CSS directly when available. Before implementing
  the direction, create or update the project's `DESIGN.md` unless the
  user limits the output or file changes. Apply the
  [principles](references/principles.md) as you build and compare.
- **Research or a brief only.** Follow the research guide up to the
  requested deliverable. Keep a read-only comparison in the reply.

## Verify the result

For a review, tie each finding to a visible consequence and a concrete fix.
Separate broken behavior and accessibility barriers from polish. Identify
uncertainties as questions. For implementation, check the changed view at
relevant widths and in the affected interaction states. Report what you
verified and any remaining gaps. Mention the brief if you wrote one.
