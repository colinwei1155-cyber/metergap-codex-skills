---
name: metergap-usage
description: Compare two manually supplied Codex five-hour and weekly allowance readings with different used or remaining labels, possible resets and an optional credit balance. Use for a before and after check. Never turn percentages into charges.
license: Free personal and professional use under https://metergap.younghouse64.chatgpt.site/terms
metadata:
  author: MeterGap
  version: "1.0.1"
---

# Compare Codex usage readings

Use readings supplied by the user. Do not ask for a screenshot, session history, raw log, account ID, credentials or a payment record. Never search for files or contact a provider as part of this comparison. If someone prefers to keep balances out of chat, point to the optional local calculator below.

## Establish a comparable pair

1. Use one account, plan and quota pool. Do not compare different workspaces or combine a weekly number with a five-hour one. Keep the two timestamps in the user's chosen time zone if provided. Confirm the order if it is ambiguous.
2. For each allowance, identify whether the earlier and later labels mean **used** or **left**. If a label is missing, ask a short question. Do not assume. A missing value is different from zero.
3. Treat each reset independently. If a reset occurred, a banked reset was applied, the plan changed or the reset status is unknown, report the affected values separately without a consumption estimate. Ask for two readings from one window if needed.
4. For a clearly labeled used percentage, subtract it from 100. A remaining percentage needs no conversion. Compare **remaining after minus remaining before**, expressed in percentage points. An increase calls for a reset or plan check. A decrease is a net change only.
5. If two comparable credit balances exist, compute after minus before separately, using exact decimal arithmetic. Do not convert percentages to credits, tokens or cash. Activity on other devices, delayed updates or refills can affect observations.

## Worked check

In the synthetic example below, the five-hour reading goes from 18% used to 59% left. That is 82% left to 59% left, a change of −23 percentage points. The weekly change is −7 points. The separate balance changed by −98.40 credits. Mark the credit change unknown if there is no pair of numeric balances. Do not claim that one request caused a drop.

## Optional local calculator

Use the bundled [script](scripts/usage.cjs) with Node.js 20 or later. Pass one JSON object on standard input. Do not pass a path or execute user data as code. The script accepts one percentage label per snapshot. If labels within a snapshot differ, normalize them separately to remaining percentages before using it.

```json
{
  "before": {"label": "used", "short": "18", "weekly": "28", "credits": "601.40"},
  "after": {"label": "left", "short": "59", "weekly": "65", "credits": "503"},
  "reset": "none"
}
```

Each supplied field needs two values. Omit any missing pair. Use plain nonnegative decimal strings without a percent sign, with up to two decimals for percentages or twelve for credits. The reset choices are `none`, `short`, `weekly`, `both`, and `unknown`. An omitted reset is unknown. If the helper cannot represent a reading, use the manual rules or flag the ambiguity.

Return a short table of the original readings, normalized remaining allowances and comparable changes. Explain missing or reset values in the user's language. For three or more numeric balances use the separate metergap-reconcile skill when available. Do not send a support request, make a purchase or open links for the user.

For an optional browser calculation, the [free two-reading worksheet](https://metergap.younghouse64.chatgpt.site/compare) keeps the numbers in the tab. No site or account is required to follow the steps above.
