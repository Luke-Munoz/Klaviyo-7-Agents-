# 03 — Segmentation

Segmentation is the single highest-leverage tactic in Klaviyo. Per Klaviyo's own benchmark across 2.5 billion emails, properly segmented campaigns produce ~3x higher RPR, 1.63x higher open rates, and 2.16x higher click rates than broad sends. Brands that move from broadcast to behavioral segmentation typically lift email revenue 40–80% with no additional traffic.

---

## Core Principle

Segments answer two questions, not one: **who to send to** and **who NOT to send to**. Most accounts focus only on inclusion. The exclusion side is at least as valuable.

Also: **segments are not lists.** Lists are consent boundaries (main marketing, SMS, etc.). Segments are dynamic groupings based on behavior, properties, and engagement. Lists are static membership; segments update in real time as customers' behavior changes.

---

## The 5 Core Segments Every Brand Needs

If these aren't built, start here before doing anything else. These five segments alone cover ~80% of segmentation's revenue lift.

### 1. Active Buyers (purchased in last 90 days)

**Definition:** `Placed Order at least once in the last 90 days`

**Why:** Highest purchase momentum. Most likely to buy again. Highest tolerance for send frequency.

**Send strategy:** 3–5 emails per week with product-affinity content (cross-sell, new arrivals in their category, complementary items).

### 2. Engaged Non-Buyers (opened/clicked recently, no purchase)

**Definition:** `Opened Email at least once in last 30 days OR Clicked Email at least once in last 30 days, AND Placed Order zero times over all time`

**Why:** They're paying attention but haven't converted. They need objection handling, social proof, and a clear conversion path.

**Send strategy:** Offer-forward, single-CTA campaigns. Bestsellers, reviews, urgency. 2–3 sends per week.

### 3. VIP Customers (top 10–20% by lifetime value)

**Definition:** `Historic Customer Lifetime Value greater than [your top 10–20% threshold]` (calculate from your data)

**Why:** Disproportionate revenue. Lowest cost to retain. Highest emotional connection to the brand.

**Send strategy:** Exclusive access, early product launches, handwritten-tone emails. Different content from main list. Treat them differently or they leave.

### 4. At-Risk Customers (91–180 days since last order, no recent activity)

**Definition:** `Last purchase 91–180 days ago AND no email opens in last 30 days`

**Why:** They're sliding toward lapse but haven't gone yet. A targeted win-back at this stage recovers 10–15% before they go fully dormant. After 180 days the recovery rate drops sharply.

**Send strategy:** Triggered into a winback flow (see Flow 5 in `02-flow-architecture.md`). Different (heavier) discount strategy than VIP.

### 5. Unengaged Subscribers (no opens in 90+ days, never purchased)

**Definition:** `No email opens in last 90 days AND Placed Order zero times over all time`

**Why:** They're dead weight on the list. Continued sending hurts deliverability for the engaged audience.

**Send strategy:** Minimal — 1 send per month at most. Primary goal is to sunset anyone hitting 180 days unengaged (see Flow 10).

---

## RFM Segmentation (The Advanced Layer)

RFM — Recency, Frequency, Monetary — is the backbone of mature ecommerce segmentation. Klaviyo auto-calculates RFM scores via its predictive analytics, so the model calibrates to the specific brand's data, not industry averages.

**The five RFM groups:**

| Group | RFM Profile | Approach |
|-------|-------------|----------|
| **Champions** | High R, F, M | Reward, involve in product feedback, activate as advocates. Drive 30–40% of revenue from 5–10% of customers. |
| **Loyal Customers** | High F + M, slightly lower R | Loyalty program enrollment. Strong retention targets. |
| **Potential Loyalists** | Recent, 1st–2nd purchase | Onboarding focus. Education, cross-category exposure, habit building. |
| **Needs Attention** | Mid R + F | Re-engagement with product-specific recs (not generic "we miss you"). |
| **At Risk / Hibernating** | Low R | Aggressive winback. Time-limited offers, "last chance" framing. |

**Implementation:** Klaviyo's predictive RFM segments are available on accounts with 500+ orders and an integrated ecommerce platform. They auto-populate — no manual setup needed beyond enabling.

---

## Predictive Segmentation (The AI Layer)

Klaviyo's predictive properties are one of the most underused features in the platform. They use machine learning on the account's own data to project future behavior.

**Three predictive properties worth using:**

### Predicted CLV
Klaviyo projects each customer's future value. Build a "High Predicted CLV" segment (top 10–20% of predictions) and treat them with VIP-level intensity **before** they've earned that status through historical spend.

**Use case:** A new customer with a high first order and engagement pattern matching past VIPs gets VIP treatment from day 30, not day 365.

### Churn Risk
Klaviyo flags customers with high churn probability before they actually lapse. Build a "High Churn Risk" segment as a trigger for proactive winback.

**Performance lift:** Brands using predictive churn triggers typically recover 12–18% more at-risk customers vs. time-based winback triggers alone.

### Predicted Next Order Date
Klaviyo projects when each customer will likely repurchase. Send urgency campaigns timed to arrive just **before** the predicted window. For consumables (supplements, skincare, pet food) this dramatically outperforms generic timing.

**Important:** Predictive properties require enough order history per customer to be reliable. They work best for repeat-purchase brands. For pure one-time-purchase categories, RFM and behavioral segmentation matter more.

---

## Exclusion Segments (The Underused Lever)

This is the single biggest blind spot in most accounts. Building exclusion segments and applying them consistently across campaigns is one of the highest-ROI changes possible.

**The four exclusion segments every account needs:**

### 1. Recent Buyers (last 7–14 days)
**Definition:** `Placed Order at least once in last 7 days`
**Use:** Exclude from promotional campaigns. Don't hit someone with a promo right after they paid full price.

### 2. Recently-Emailed Non-Engagers
**Definition:** `Received Email 3+ times in last 7 days AND Opened Email zero times in last 7 days`
**Use:** Pause sends for 7 days. Improves overall engagement rate, protects deliverability.

### 3. Active Flow Members
**Definition:** Customers currently in any high-touch flow (welcome, abandoned cart, winback)
**Use:** Exclude from broadcast campaigns to avoid message conflict and oversend.

### 4. Soft Bounce Accumulators
**Definition:** Customers with 2–3 soft bounces in last 30 days
**Use:** Suppress temporarily. Continued sends hurt domain reputation.

**Impact:** Brands running tight exclusion segments see 20–30% lower unsubscribe rates on promo campaigns with no reduction in total revenue.

---

## Product-Affinity Segmentation

For brands with multiple categories or product lines, segment by what customers have bought (or browsed):

**By purchase:** `Has ordered product` filtered by collection, tag, or SKU
**By browse:** `Viewed Product` filtered by category in last 30 days
**By cross-category:** Customers who bought in both Category A AND Category B (highest-affinity, best for bundles and loyalty)

**Why:** Skincare buyers should get skincare content. Supplement buyers should get supplements. Sending Category A content to Category B buyers degrades engagement and trains them to ignore.

---

## Cross-Channel Segmentation (Email + SMS)

Klaviyo manages both channels, which enables behavioral segmentation across them.

**Useful cross-channel segments:**

- **Email-engaged, SMS-not-opted-in** → target with SMS opt-in campaign. Often 15–25% opt-in rate.
- **SMS-only subscribers** → send email opt-in prompts via SMS flow, not just at checkout.
- **High-CLV, no SMS** → dedicated SMS acquisition push. These are the most valuable cross-sells.

**Benchmark:** Per Klaviyo 2026 data, SMS flows are 7.6% of sends but drive 45.2% of total SMS revenue. SMS is highly responsive when targeted; broad SMS blasts perform poorly and burn the list fast.

---

## Common Segmentation Mistakes

**1. Over-segmentation.** Building 30 segments before measuring whether 5 are working. Start narrow, measure RPR by segment for 30 days, then expand only where data justifies it.

**2. Overlapping segments.** If >40% of subscribers appear in multiple "active" segments, the logic is too loose. Tighten criteria to create distinct audiences.

**3. Static segments that should be dynamic.** Klaviyo segments update in real-time as customers' behavior changes. If a segment is built on a one-time condition that won't auto-update (e.g., a manually imported list), it's actually a list, not a segment.

**4. Never measuring segment performance.** Track RPR by segment. If a segment doesn't drive distinct RPR vs. the main list, it's not earning its complexity.

**5. Ignoring exclusion.** Building inclusion segments without paired exclusion logic. The whole point of segmentation is precision; exclusion is half of that precision.

**6. Sending to "everyone" by default.** When in doubt, sending to the full list is the default for most marketers. It shouldn't be. The default should be "Engaged Subscribers + relevant behavioral segment." Full-list sends should be rare and reserved for major launches.

---

## Segmentation Audit Checklist

When auditing an account:

- [ ] The 5 core segments exist and are actively used
- [ ] At least one exclusion segment is applied to promotional campaigns
- [ ] RFM segments are enabled (account has 500+ orders required)
- [ ] Predictive properties are enabled and at least one is used in segmentation
- [ ] No segment overlap exceeding 40% between "active" segments
- [ ] Recent campaigns sent to segments, not the full list
- [ ] Segment RPR is being measured and compared month over month

---

## Measuring Segmentation Quality

The metrics that matter:

- **Revenue per recipient (RPR) by segment** — the truth metric. Top flows hit $7.79+ RPR per Klaviyo 2026 benchmarks. Campaigns below $1 RPR indicate targeting problems.
- **Segment overlap %** — under 40% between distinct active segments
- **Flow entry rate by segment** — measures whether segments are correctly feeding flows
- **Churn rate by cohort** — is the "at-risk" segment growing as a share of the list? If yes, retention is losing ground to lapse.

When RPR is low and the targeting is right, the problem is content or offer. When RPR is low and the targeting is wrong, no content fix will save the campaign.
