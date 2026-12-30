# MeterGap · Codex usage skills

**Did your Codex allowance drop, or did the label switch from used to remaining?** These two free skills check the numbers you can actually see. They use typed readings, so you can leave prompts, source code and session files on your computer.

[Compare percentages in your browser](https://metergap.younghouse64.chatgpt.site/compare) · [Check multiple balances](https://metergap.younghouse64.chatgpt.site/reconcile) · [Try a sample replay](https://metergap.younghouse64.chatgpt.site/demo)

| Question | Choose | What you get |
| --- | --- | --- |
| How much did my five-hour and weekly allowances change? | [`metergap-usage`](skills/metergap-usage/SKILL.md) | Separate changes in percentage points, reset handling and an optional balance delta |
| Did two sessions capture the same balance? | [`metergap-reconcile`](skills/metergap-reconcile/SKILL.md) | Duplicate and conflicting timestamps, decreases, increases and net change |

## Try it with synthetic readings

A five-hour reading of **18% used** means **82% left**. If the next screen shows **59% left** in the same window, the allowance fell by **23 percentage points**. No credit cost follows from that number.

Now compare an actual series of sample credit balances.

| Time in UTC | Balance | Change |
| --- | ---: | ---: |
| 09:33 | 601.40 | — |
| 09:41 | 554.00 | −47.40 |
| 09:41 | 554.00 | Duplicate |
| 09:43 | 503.00 | −51.00 |
| 09:50 | 523.00 | +20.00 |

The balance fell **98.40** before the increase. It ended **78.40** lower. If the two 09:41 values disagree, the calculator excludes that instant and splits the comparison there.

## Run locally without an agent

Download the repository or clone it. Node.js 20+ is sufficient. The two calculators need no npm packages, secret keys, service login or network requests. They read only standard input.

```sh
git clone https://github.com/colinwei1155-cyber/metergap-codex-skills.git
cd metergap-codex-skills
node skills/metergap-usage/scripts/usage.cjs < examples/allowances.json
node skills/metergap-reconcile/scripts/reconcile.cjs < examples/balances.txt
node --test
```

In PowerShell, use `Get-Content` for the two input examples.

```powershell
Get-Content -Raw examples/allowances.json | node skills/metergap-usage/scripts/usage.cjs
Get-Content -Raw examples/balances.txt | node skills/metergap-reconcile/scripts/reconcile.cjs
```

For the allowance check, use the [example shape](examples/allowances.json) and indicate which window reset. Omit a pair you cannot observe. For the balance check, use a single day and time zone with uniform time precision. The script accepts up to 250 short rows. Keep accounts, plans and credit pools separate.

## Use with Codex

Read either `SKILL.md` first. Copy the chosen skill folder into your project's `.agents/skills/` directory or use the [Skills CLI](https://github.com/vercel-labs/skills) from a trusted project. The optional installer accesses the network.

```sh
npx skills add colinwei1155-cyber/metergap-codex-skills --list
npx skills add colinwei1155-cyber/metergap-codex-skills --skill metergap-reconcile -a codex
npx skills add colinwei1155-cyber/metergap-codex-skills --skill metergap-usage -a codex
```

Try this prompt with the synthetic example.

> Use $metergap-usage to compare 18% used before and 59% left after for the same five-hour window. No reset. I don’t have a numeric credit balance.

Or, with the reconciliation skill installed,

> Use $metergap-reconcile for these same-day UTC readings from one account. 09:33 601.40, 09:41 554, 09:41 554.00, 09:43 503, 09:50 523. Show decreases, increases and net change.

Do not send private logs to an assistant. Anything you paste into a chat is processed under that provider's settings. To keep actual balances out of chat, use the standalone scripts or the browser worksheets.

## When you need source lines

The [free local log check](https://metergap.younghouse64.chatgpt.site/check) can tell you whether saved rollout files contain comparable numeric balances. If all you have are percentages, stay with the free comparison for this question.

[MeterGap for Codex](https://metergap.younghouse64.chatgpt.site/#get) is a separate, optional **US$9 one-time** offline viewer for one user. Version 1.0 traces changes to saved log lines, ranks distinct declines of up to ten minutes and exports reports. You do not need it for either skill.

MeterGap is independent of OpenAI. Sampled readings cannot establish the cost of a specific prompt or prove a billing error. See [use terms](NOTICE.md). Please keep account details and logs out of public issues.
