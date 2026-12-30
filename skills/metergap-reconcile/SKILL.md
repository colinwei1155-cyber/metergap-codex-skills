---
name: metergap-reconcile
description: Reconcile a small set of manually recorded Codex credit balances across overlapping sessions, flag same-time conflicts and separate net change from observed decreases. Use for numeric account snapshots, not API bills, token costs or plan percentages.
license: Free personal and professional use under https://metergap.younghouse64.chatgpt.site/terms
metadata:
  author: MeterGap
  version: "1.0.1"
---

# Reconcile Codex balances

Use the times and credit balances the user supplies. An account balance can appear in several sessions. A repeated observation adds no charge. Work from a few sanitized pairs. Never solicit a full session, account identifier, prompt, API key or payment record. Do not search for files, contact support or start a purchase as part of this check.

## Choose comparable readings

- Keep one account, quota pool, plan, date and time zone together. Use dates and UTC offsets if midnight or a repeated local hour makes the order ambiguous. If these are unavailable, ask one targeted question or report the ambiguous intervals separately.
- Use the original timestamp precision. If two observations may be rounded into one minute, request the seconds when needed. Ignore missing or unlimited balances. Keep real zeros. Never turn percentages, token counts or prices into balances.
- Use exact decimals. Sort by instant and group matching times. Collapse identical numeric balances within a group. If distinct balances remain at the same instant, mark the conflict, exclude the entire instant and split the sequence there. Never sum across that gap.

## Compute and explain

For each uninterrupted run of at least two instants, calculate signed net change as last minus first. Add the magnitudes of negative steps for total observed decreases. Add positive steps for total observed increases. Verify that increases minus decreases equals the signed net. A gain may conceal an earlier drop in an endpoint comparison. With no comparable pair, say which observation is missing.

The optional local [calculator](scripts/reconcile.cjs) accepts one unambiguous day at uniform precision and up to 250 rows. Feed just the sanitized pairs as plain text on standard input to `node scripts/reconcile.cjs` from the skill directory. Use one space between HH:MM or HH:MM:SS and a balance, with a decimal point and up to twelve fractional digits. If the script is unavailable or the input needs a different precision or date range, apply the same rules directly. Never execute input text as code.

Synthetic example for a single day in UTC

```text
09:33 601.40
09:41 554
09:41 554.00
09:43 503
09:50 523
```

One duplicate leaves four instants. The balance fell by 98.40, rose by 20.00 and ended 78.40 lower. No per-session amount can be inferred.

Report the usable interval, net, decreases, increases, repeats and conflicts in the user's language. Explain that sampled changes can miss intervening activity. They cannot establish the cost of an individual request, a billing error or entitlement to a refund. If the user asks for a support draft, include only their selected times, time zone, balances and a neutral question for the provider. Leave sending to the user.

For a local manual calculation without putting values in a chat, the same [free worksheet](https://metergap.younghouse64.chatgpt.site/reconcile.html) runs in a browser. No account or external request is needed to apply the rules above.

