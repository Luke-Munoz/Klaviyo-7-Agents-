# 06 — Benchmarks & KPIs

What "good" looks like in Klaviyo, by metric, by flow type, by send context. Use these to diagnose whether a program is healthy, underbuilt, or broken — and where to focus optimization effort.

---

## Core Principle

**Revenue per recipient (RPR) is the truth metric.** Open rates are increasingly unreliable due to Apple MPP. Click rates are leading indicators. RPR is the lagging-but-honest measure of whether email is actually working.

Don't optimize for opens. Optimize for revenue. Open rate is signal, not goal.

---

## Program-Level Benchmarks

These describe what a healthy email program looks like at the account level.

| Metric | Healthy | Excellent | Note |
|--------|---------|-----------|------|
| Email % of total revenue | 25–35% | 35%+ | Below 20% suggests the program is underbuilt or the channel mix is off |
| Flows % of email revenue | 30–40% | 40–50% | Below 25% means flows are underbuilt |
| Campaigns % of email revenue | 50–70% | — | Campaigns should be amplification, not the foundation |
| Email + SMS combined % of revenue | 30–40% | 40%+ | SMS layered correctly compounds email value |

**The diagnostic:** If campaigns are driving 80%+ of email revenue, flows are broken or missing. If flows are driving 60%+, the campaign program is underbuilt. The right balance is roughly 35/65 flows-to-campaigns by revenue contribution.

---

## Flow Benchmarks (RPR by Flow Type)

These are per-recipient revenue benchmarks per Klaviyo 2026 data and broader agency aggregates. RPR is the recipient-weighted revenue from the flow.

| Flow | Healthy RPR | Top-performing RPR | Notes |
|------|-------------|---------------------|-------|
| Abandoned Cart | $3.50–$5.50 | $7+ | Highest-revenue flow in most accounts |
| Welcome Series | $2.00–$4.00 | $5+ | Conversion-weighted; first-time buyer rate matters more |
| Browse Abandonment | $2.00–$3.50 | $4+ | Lower per-recipient than cart, but 3–5x the volume |
| Post-Purchase Thank You | $1.00–$2.50 | $3+ | Long-tail through repeat purchase, not immediate revenue |
| Winback | $2.00–$3.50 | $4+ | Highly variable by lapse depth |
| Back in Stock | $4.00–$8.00 | $10+ | Highest intent of any trigger |
| Replenishment | $3.00–$5.00 | $6+ | Predictable for consumables |
| VIP / Cross-Sell | $2.00–$4.00 | $5+ | Loyalty value bigger than direct conversion |

**Top-performing Klaviyo flows hit $7.79+ RPR overall** (Klaviyo 2026 benchmarks). If a flow is below $1 RPR consistently, it needs rework — usually trigger, copy, or audience quality.

---

## Conversion Rate Benchmarks (per flow)

| Flow | Healthy Conversion | Notes |
|------|-------------------|-------|
| Abandoned Cart | 15–25% recovery of abandoned carts | "Recovery rate" not "conversion rate" — % of carts saved |
| Welcome Series | 5–15% of new subscribers to first-time buyers | Conversion is over full series duration |
| Browse Abandonment | 3–7% | Lower than cart because lower intent |
| Back in Stock | 15–30% | Explicit intent makes this the highest converter |
| Winback | 3–8% of lapsed customers | Diminishes with lapse depth |
| Replenishment | 8–15% | Aligned with natural repurchase cycle |

---

## Campaign Benchmarks

By campaign type. Engagement metrics with Apple MPP context.

| Metric | Healthy | Excellent | Note |
|--------|---------|-----------|------|
| Open rate (engaged segment) | 35–50% | 50%+ | Inflated by MPP — treat as directional only |
| Click rate | 1.5–3% | 3%+ | More honest than open rate |
| Click-to-open rate (CTOR) | 8–15% | 15%+ | Best engagement signal — clicks per real opener |
| Conversion rate (purchase) | 0.1–0.5% | 0.5–1%+ | Highly variable by category and AOV |
| RPR (engaged segment) | $0.50–$2.00 | $2+ | Below $0.50 indicates targeting issue |
| RPR (full-list broadcast) | $0.10–$0.50 | $0.50+ | Lower because audience is broader |
| Unsubscribe rate per send | <0.2% | <0.1% | Above 0.5% is a red flag |
| Spam complaint rate | <0.1% | <0.05% | Above 0.3% triggers Gmail placement penalties |

---

## List Health Benchmarks

| Metric | Healthy | Concerning |
|--------|---------|------------|
| Engaged subscribers (opened/clicked last 90 days) | 30–50% of active list | <20% suggests cold list or deliverability issue |
| Active buyers (purchased last 90 days) % of list | 5–15% | Lower may indicate acquisition outpacing retention |
| List growth rate (monthly) | 3–8% net | Negative = churn outpacing acquisition |
| Sunset rate (removed unengaged annually) | 10–20% of list | Healthy hygiene; below 5% means dead weight is accumulating |

**Important:** A shrinking active list with rising RPR is healthier than a growing dead list. Don't optimize for size at the expense of engagement.

---

## SMS Benchmarks

SMS performs very differently from email. Per Klaviyo 2026 data:

| Metric | Healthy | Notes |
|--------|---------|-------|
| SMS as % of SMS-eligible audience opted in | 15–30% | Cross-channel opt-in from engaged email is the biggest lever |
| Open rate | 90%+ | Effectively universal; not a useful optimization metric |
| Click rate | 8–15% | Real engagement signal |
| Conversion rate | 1–5% | Higher than email due to immediacy |
| Unsubscribe (STOP) rate | <1% per send | Above 2% indicates frequency or targeting issue |
| Flow contribution to SMS revenue | 40–50% | Per Klaviyo: SMS flows are 7.6% of sends, 45.2% of SMS revenue |

**SMS is highly responsive but unforgiving.** Send to a poor segment and the list burns fast. Be more selective on SMS than email.

---

## The 15 Metrics To Actually Track

Most accounts drown in metrics. These are the 15 worth ongoing attention:

### Revenue & Conversion
1. **Total email + SMS revenue** (and as % of total ecommerce revenue)
2. **Revenue per recipient (RPR)** — overall, by flow, by campaign type
3. **Conversion rate** — by flow, by major campaign
4. **Customer lifetime value (CLV)** — track quarterly cohort trends

### Engagement
5. **Click rate** (more reliable than opens post-MPP)
6. **Click-to-open rate (CTOR)** — best per-message quality signal
7. **Active engaged subscribers** (last 90 days) — absolute count and % of list

### List Health
8. **List growth rate** (net new subscribers per month)
9. **Unsubscribe rate per send** — trend over time, by campaign type
10. **Spam complaint rate** — must stay below 0.3% always

### Deliverability
11. **Inbox placement rate** (use GlockApps, Litmus, or equivalent monthly)
12. **Hard bounce rate per send** — must stay below 2%
13. **DMARC alignment %** — should be >95% from monitoring reports

### Program Diagnostics
14. **Flow revenue % of email revenue** — target 30–40%+
15. **Segment overlap %** — under 40% between distinct active segments

---

## Diagnostic Thresholds (When to Take Action)

These are the red lines. Crossing them should trigger investigation, not panic.

| Threshold Crossed | Action |
|-------------------|--------|
| Spam complaint rate >0.3% (any send) | Immediate audit. Pause campaign cadence. Review last 30 days of acquisition. |
| Open rate dropping >20% month-over-month | Deliverability investigation. Check engagement segment freshness. |
| Unsubscribe rate >0.5% on a single send | Audit that specific campaign — content/audience mismatch likely |
| Flow RPR dropping below 50% of historical | Audit flow logic, trigger, creative refresh |
| Engaged subscriber % falling below 20% | Aggressive sunset + acquisition quality review |
| RPR on full-list campaign < $0.10 | Stop broadcasting to full list. Tighten segmentation. |
| Hard bounce rate >2% on a send | List quality issue. Audit acquisition source. Verify list before next send. |

---

## How To Frame Performance Reporting

When reporting on email program performance, structure around what actually matters:

1. **Revenue contribution** — email + SMS % of total ecommerce revenue (the headline)
2. **Flow performance** — top 5 flows by revenue, RPR trend by flow
3. **Campaign performance** — RPR by campaign type, week over week
4. **List health** — engaged %, growth rate, sunset cadence
5. **Deliverability** — inbox placement, complaint rate, DMARC alignment
6. **Cohort retention** — repeat purchase rate by acquisition cohort

Do **not** lead reports with open rate. It's the worst metric post-MPP and signals to leadership that you don't understand the channel.

---

## What "Top 10%" Looks Like

The best Klaviyo accounts share these characteristics. They're aspirational benchmarks for mature programs.

- Email + SMS drives 35–45% of total ecommerce revenue
- Flows generate 40–50% of email revenue
- Top flows (cart, welcome, back-in-stock) hit $7+ RPR
- Engaged subscriber % is 40–50% of total active list
- Spam complaint rate consistently under 0.05%
- Inbox placement at Gmail >90%, Outlook >80%
- DMARC at `p=reject`, BIMI displaying brand logo
- Quarterly cohort retention shows year-over-year improvement
- Less than 40% of revenue from any single campaign or flow (no single point of failure)

These don't happen by accident. They come from disciplined system thinking — flows working as the foundation, campaigns amplifying, segmentation precise, deliverability protected, and continuous measurement against these benchmarks.
