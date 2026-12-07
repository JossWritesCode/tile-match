# TileMatch v1.2 — QA Release Gate Rules

## Release Gate Criteria

All automated checks in `tests/release-gate.spec.ts` must satisfy every rule below before the QA Lead can sign off on a **SHIP** decision:

1. **No Hardcoded Sleeps:** Zero `page.waitForTimeout()` calls anywhere in the test suite. Use web-first auto-retrying assertions (`expect(locator)...`).
2. **No Silent Tests (False Greens):** Every test must contain meaningful DOM or state assertions that fail if the feature breaks.
3. **Full Test Isolation:** Tests must not share browser pages, `localStorage`, or board state. Each test must pass independently in any order.
4. **Stability (5/5 Consecutive Passes):** All non-bug tests must pass 5 consecutive times (`npx playwright test --repeat-each=5`) with zero flakiness.
5. **Speed Budget:** Full suite execution must complete in **under 30 seconds**.
6. **Product Bug Policy (Automatic BLOCK):** If a test failure is traced to a real defect in application code (`index.html`, `css/style.css`, or `js/game.js`), **do not weaken or skip the test**. Leave the failing test in place, attach Trace Viewer evidence, and mark the release as **BLOCK**.

---

## Engineering Handover & Release Decision

- **Release Version:** TileMatch v1.2
- **Decision:** `[ ] SHIP   [ ] BLOCK`
- **Suite Runtime:** `___ seconds`
- **Stability Check (5/5 runs):** `___ / 5`

### Test Suite Fixes Applied

- [ ] Removed silent/false-green test by adding assertions
- [ ] Removed `page.waitForTimeout()` race condition
- [ ] Eliminated cross-test state pollution (isolated fixtures)

### Confirmed Product Bugs (If BLOCK)

- **Failing Test:**
- **Root Cause (File & Line):**
- **Trace Viewer Evidence:**
