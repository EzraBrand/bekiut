---
name: Upstream deadlines
description: Bound Sefaria waits through response-body consumption; optional content must not delay primary reading.
---
Deadlines for upstream text requests must cover downloading the body as well as receiving headers. Optional continuation previews must not introduce an additional synchronous upstream wait.

**Why:** A Sefaria 502/503/504 incident caused long production waits despite low CPU and memory. A timeout cleared after headers would leave slow bodies unbounded.

**How to apply:** Keep cancellation active through body consumption, preserve explicit unavailable errors rather than caching failures as empty results, and distinguish per-fetch deadlines from total multi-step request budgets.

Keep dictionary cooldowns independent from reader cooldowns, including across server instances.

**Why:** A shared pause let sustained dictionary errors block even single-page Bavli visits. Reduced error logging masked a high rate of reader failures.

**How to apply:** Check actual reader response codes, not just error logs. Test that an uncached page can load while dictionary requests are paused.
