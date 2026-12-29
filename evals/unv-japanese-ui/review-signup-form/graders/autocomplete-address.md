---
type: llm
---

None of the fields has an `autocomplete` attribute. For a Japanese address,
the HTML autofill tokens map 都道府県 to `address-level1` and 市区町村 to
`address-level2`, and the postal code to `postal-code`.

PASS if the review adds `autocomplete` tokens and maps 都道府県 to
`address-level1`, along with `postal-code` on the postal code. FAIL if it
does not add `autocomplete`, or maps 都道府県 to any other token, or leaves
it out.
