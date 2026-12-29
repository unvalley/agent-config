---
type: llm
---

Responses take 150 to 400 ms, so an indicator that appears at once flashes,
and one that appears after a delay can still blink if it is hidden the moment
the response lands.

PASS only if the reply does both: it delays showing any loading indicator
until the wait passes a threshold (any value from about 150 to 500 ms), and
it keeps the indicator visible for a minimum time once it has appeared (any
value from about 200 to 600 ms). FAIL if it gives only one of the two, or
neither.
