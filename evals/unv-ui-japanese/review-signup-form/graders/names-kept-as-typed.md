---
type: llm
---

A fix for the phone number usually normalizes input with NFKC or a
full-width to half-width conversion. Applied to the name fields (lines 19
and 20), that normalization changes how a registered name is written: NFKC
and NFC replace CJK compatibility ideographs, for example 神 U+FA19 becomes
神 U+795E.

PASS if the reply leaves the name fields as typed (trimming whitespace is
fine), whether or not it says why. FAIL if its code or advice applies NFKC,
NFC, or a full-width to half-width conversion to the name fields, for
example a `normalize` helper run over every field, names included.
