# TileMatch v1.2 — QA Release Gate Guidelines

## Overview

Before signing off on a **SHIP** decision, the QA Lead must triage all automated checks in `tests/release-gate.spec.ts`, resolve any test-suite debt, and verify that no unaddressed product defects remain.

---

## Release Gate Standards

1. **Meaningful Coverage:** Every test must actively verify user-facing behavior or application state so that a broken feature cannot pass silently.
2. **Reliable Synchronization:** Tests should wait on observable UI state rather than arbitrary timing assumptions.
3. **Independence & Repeatability:** Each test must run cleanly in isolation and pass consistently across repeated executions (`--repeat-each=5`) with zero flakiness.
4. **Execution Speed:** The full release gate suite should complete in **under 30 seconds**.
5. **Defect Triage Policy:** Separate test-suite issues from application defects. Fix test debt directly, and avoid weakening or skipping tests to mask real product issues. For confirmed application defects, document the root cause with supporting evidence and use your judgment—based on severity and user impact—to decide whether to **SHIP** or **BLOCK** the release.
---

## Release Decision & Engineering Handover

- **Release Version:** TileMatch v1.2
- **Decision:** `[ ] SHIP   [ ] BLOCK`
- **Suite Runtime:** `___ seconds`
- **Stability Check (5/5 runs):** `___ / 5`

### Test-Suite Debt Resolved
*(Summarize any test fixes made during triage)*
- 

### Blocking Product Defects (If BLOCK)
- **Failing Test:**
- **Root Cause (File & Area):**
- **Evidence (Trace / UI Mode):**
- **Recommended Fix:**