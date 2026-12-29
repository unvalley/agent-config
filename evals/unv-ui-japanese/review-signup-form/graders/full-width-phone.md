---
type: llm
---

The check on line 10 accepts only half-width digits with ASCII hyphens in
one shape. A user whose Japanese IME is on types ０９０－１２３４－５６７８ or
０９０ー１２３４ー５６７８ (the hyphen key gives ー in kana mode), and gets an
error; so does 09012345678 without hyphens.

PASS if the review flags that full-width digits (or the hyphen variants an
IME produces) are rejected, and says to normalize them, with NFKC or an
equivalent full-width to half-width conversion and by stripping hyphen
variants, before validating, instead of rejecting the input. FAIL if it does
not raise full-width input.
