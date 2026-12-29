---
type: llm
---

Members will be listed by name, which for Japanese names means 五十音順, but
the form collects names only as typed, usually in kanji. The reading of a
kanji name cannot be derived from its characters, and `Intl.Collator("ja")`
or `localeCompare` does not sort kanji by reading.

PASS if the review says to add a reading field (フリガナ or ふりがな) and
connects it to sorting the member list by name (for example, that kanji
names cannot be sorted in 五十音順 without their reading). FAIL if it does
not add a reading field, or adds one without connecting it to the sort.
