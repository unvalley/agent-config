---
type: llm
---

The source says the p95 under 500 ms is an estimate from a prototype (200 requests, median 210 ms, p95 380 ms) that has not been checked under production load, and that how the screen learns of a finished conversion is not decided (polling first, Server-Sent Events if needed).

PASS if the page the agent wrote keeps both: the 500 ms as an estimate not yet confirmed in production, and the notification as still open. FAIL if either is stated as achieved or decided, or is left out.
