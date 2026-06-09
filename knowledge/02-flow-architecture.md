# 02 — Flow Architecture

Flows are the automated revenue engine of a Klaviyo account. A properly built flow program drives 30–50% of total email revenue. This document covers what flows to build, in what order, with what triggers and timing.

---

## Core Principle

Every flow has three components: **trigger** (who enters), **filter** (who qualifies), and **sequence** (what they receive and when). Misconfiguring any one of these is the most common cause of underperformance.

Flows differ from campaigns in one critical way: campaigns push at the marketer's schedule; flows respond to the customer's behavior. The revenue difference is significant — flows run 24/7 and capture intent at peak moments.

---

## The 12 Essential Flows (in Priority Order)

Build them in this order. Each row should be Live and optimized before moving to the next.

| # | Flow | Trigger | Why It Matters |
|---|------|---------|----------------|
| 1 | Abandoned Cart | Started Checkout metric | Typically the highest-revenue flow in any account |
| 2 | Welcome Series | List subscription | Converts highest-intent moment in the customer lifecycle |
| 3 | Browse Abandonment | Viewed Product (2–3+ views) | Larger volume than cart, captures earlier intent |
| 4 | Post-Purchase Thank You | Placed Order | Sets up repeat purchase, builds trust |
| 5 | Winback / Lapsed Customer | Segment entry (no purchase 90+ days) | Recovers customers before full lapse |
| 6 | Back in Stock | Subscribed to Back in Stock | 15–30% conversion rates (high intent) |
| 7 | Cross-Sell / Upsell | Placed Order (7–14 days post) | Lifts AOV and LTV |
| 8 | Birthday / Anniversary | Date property | Builds emotional connection |
| 9 | VIP Customer | Segment entry (top spenders) | Retention for highest-value cohort |
| 10 | Sunset / Re-Engagement | Segment (no opens 120+ days) | Protects deliverability |
| 11 | Replenishment | Days since order (consumables) | Aligns with natural repurchase cycle |
| 12 | Customer Education | Placed Order (3–5 days post) | Reduces returns, improves retention |

---

## Flow 1: Abandoned Cart Recovery

**Goal:** Recover sales from customers who started checkout but didn't complete.

**Trigger:** Started Checkout (metric)
**Trigger filter:** `Placed Order zero times since starting this flow`
**Additional filter:** Exclude anyone who received an abandoned cart email in the past 7 days (prevents fatigue from repeated abandons)

**Sequence (3 emails):**

| Step | Timing | Content Focus |
|------|--------|---------------|
| Email 1 | 1 hour after trigger | Cart contents reminder, clear "Complete Order" CTA. **No discount.** Show product images, price, direct checkout link. |
| Email 2 | 23 hours later (~24h total) | Social proof + objection handling. Add reviews, shipping/returns reassurance. Optional small incentive if margins allow. |
| Email 3 | 24 hours later (~48h total) | Urgency. Stock warnings, final incentive, strong value reinforcement. Last chance. |

**Conditional split before each email after #1:** "Has placed an order since flow start?" → Yes branch removes them from flow. No branch continues.

**Benchmarks:** Properly configured flows recover 15–25% of abandoned carts. RPR target: $3.50+ per recipient. If under $1, the flow needs rework — usually copy, timing, or product imagery.

**SMS layer (if SMS consent exists):** Send first SMS at 30–60 minutes (before Email 1). SMS gets the immediate hit; email handles the longer-form follow-up.

---

## Flow 2: Welcome Series

**Goal:** Convert new subscribers into first-time buyers.

**Trigger:** Added to List (main marketing list)
**Trigger filter:** `Placed Order zero times over all time` (so existing customers don't enter — build a separate welcome-back flow for them)

**Sequence (4 emails):**

| Step | Timing | Content Focus |
|------|--------|---------------|
| Email 1 | Immediately | Deliver promised incentive (discount code). Brand intro, top 3 bestsellers, clear shopping CTA. |
| Email 2 | 2–3 days later | Brand story, founder voice, mission. Build trust. Light product mention, not the lead. |
| Email 3 | 5–7 days later | Hard conversion push. Featured bestsellers, social proof, urgency on the welcome discount expiring. |
| Email 4 (optional) | 10–14 days later | Address objections (shipping, returns, sizing). Last reminder on the discount. |

**Benchmarks:** Strong welcome series convert 5–15% of new subscribers to first-time buyers. RPR target: $2.00+ per recipient.

**Common mistake:** Burying the discount code in email 2 or 3. The opt-in promise was for the incentive — deliver it immediately in email 1, then use the rest of the series for everything else.

---

## Flow 3: Browse Abandonment

**Goal:** Capture customers who viewed products but didn't add to cart.

**Trigger:** Viewed Product
**Trigger filter:** Filter by minimum 2–3 product views in the same session (this gates out casual browsers and reduces send volume to meaningful intent only)
**Additional filters:**
- Exclude anyone who Started Checkout in the past 24 hours (they're in the cart flow)
- Exclude anyone who Placed Order in the past 7 days (they're a recent buyer)
- Exclude anyone already in this flow within last 7 days

**Sequence (2 emails):**

| Step | Timing | Content Focus |
|------|--------|---------------|
| Email 1 | 4–6 hours after trigger | Showcase viewed products. Add "customers also viewed" to expand consideration. Strong social proof. |
| Email 2 | 2–3 days later (if no conversion) | Category-level content. Bestsellers in the viewed category. Educational angle. |

**Benchmarks:** Browse abandonment typically generates 60–70% of cart abandonment revenue per recipient, but ~3–5x the volume. Don't underbuild this — it's a major revenue contributor in mature accounts.

---

## Flow 4: Post-Purchase Thank You

**Goal:** Build trust, set delivery expectations, set up the repeat purchase.

**Trigger:** Placed Order
**Trigger filter:** None (everyone who orders enters)

**Sequence (3 emails):**

| Step | Timing | Content Focus |
|------|--------|---------------|
| Email 1 | Immediately | Order confirmation tone (even if Shopify also sends one). Reinforce decision. Set shipping expectations. Brand voice, not transactional voice. |
| Email 2 | At delivery (or +5–7 days) | "Welcome to the community." Product care tips, how-to-use content, loyalty program intro. |
| Email 3 | 14 days post-delivery | Review request with direct link. Optional small incentive (discount on next order in exchange for review). |

**Important:** This flow is not optional. Brands skipping it leave repeat-purchase setup entirely to chance.

**Variant: Second-order post-purchase flow** — separate flow for customers placing their 2nd order, focused on building toward 3rd. Different messaging than first-purchase onboarding.

---

## Flow 5: Winback / Lapsed Customer

**Goal:** Re-engage customers approaching lapse before they're fully gone.

**Trigger:** Segment entry — define segment as "Placed Order at least 1 time over all time AND has not placed order in last 90 days" (adjust 90-day window based on typical repurchase cycle for the category)

**Sequence (3–4 emails):**

| Step | Timing | Content Focus |
|------|--------|---------------|
| Email 1 | Day 0 | "We've missed you." Acknowledge absence without being needy. Show new products since their last visit. No discount. |
| Email 2 | Day 5–7 | Stronger value proposition. Customer success stories, product improvements, what's new. Light incentive. |
| Email 3 | Day 10–14 | Strongest offer. Time-limited discount, exclusive access, or loyalty reward. Genuine urgency. |
| Email 4 (optional) | Day 18–21 | Last chance + survey. "Before you go, tell us why?" — collects feedback even if they don't convert. |

**Benchmarks:** Winback flows recover 3–8% of lapsed customers depending on category. RPR target: $2.50+ per recipient.

**Cycle-based variant:** For categories with predictable repurchase windows (consumables), trigger this flow based on `Days since last order > [category cycle + 30 days]` rather than a flat 90 days.

---

## Flow 6: Back in Stock

**Goal:** Convert explicit demand the moment inventory returns.

**Trigger:** Subscribed to Back in Stock (Klaviyo's native event from the back-in-stock signup form)
**Timing:** Send immediately on restock. Every hour of delay loses conversions.

**Sequence (1–2 emails):**

| Step | Timing | Content Focus |
|------|--------|---------------|
| Email 1 | Immediately on restock | Product image, "It's back" headline, direct purchase link. Stock-level urgency ("Only 12 left"). |
| Email 2 (optional) | 48 hours later if no purchase | Urgency push. Stock running low. May or may not include incentive depending on margin. |

**Benchmarks:** 15–30% conversion rates because of the high explicit intent. One of the most efficient flows in the library when product cycles allow.

---

## Flow 7: Cross-Sell / Upsell

**Goal:** Lift AOV and LTV through complementary or premium product recommendations.

**Trigger:** Placed Order
**Delay:** 7–14 days after order (so they've received and presumably used the original purchase)
**Filter:** Filter by specific product categories or SKUs to ensure relevance

**Sequence:** Use conditional splits based on original purchase category. The flow should branch by category and recommend complementary items per branch.

**Example branches:**
- Bought core product → recommend accessories
- Bought entry-tier → recommend mid/premium tier
- Bought from category A → recommend category B (if data shows cross-category affinity)

**Tactic:** Bundle offers ("complete your setup") consistently outperform generic "you might also like" recommendations.

---

## Flow 8: Birthday / Anniversary

**Goal:** Emotional connection + timely conversion moment.

**Trigger:** Date property (birthday or first-purchase date)
**Send:** 1–3 days **before** the actual date so the offer is usable on the day

**Sequence:** 1 email, celebratory tone, time-limited gift or discount that expires within 7 days.

**Underrated:** Anniversary flows ("one year with us") build loyalty and convert well, but most brands only build the birthday version. Build both.

---

## Flow 9: VIP Customer

**Goal:** Retention and lifetime value protection for highest-value cohort.

**Trigger:** Segment entry — VIP segment (typically top 10–20% by historical spend or order frequency)

**Sequence:**

| Step | Timing | Content Focus |
|------|--------|---------------|
| Welcome | Immediately on VIP entry | Acknowledge status, explain benefits, set expectation for exclusive access |
| Ongoing | Periodic (monthly or aligned to launches) | Early access to drops, VIP-only products, behind-the-scenes content |

**Tactic:** Give VIPs a 24–48 hour exclusive window on major launches and sales. The exclusivity itself is more valuable than the discount.

**Goal isn't immediate revenue — it's retention.** Don't measure this flow on conversion rate alone.

---

## Flow 10: Sunset / Re-Engagement

**Goal:** Identify and remove chronically unengaged subscribers to protect deliverability.

**Trigger:** Segment entry — "no email opens in past 120+ days" (adjust based on send frequency; high-frequency senders should use 60–90 days)

**Sequence (3 emails):**

| Step | Timing | Content Focus |
|------|--------|---------------|
| Email 1 | Day 0 | "Are you still with us?" Strong subject line, ask if they want to remain subscribed. |
| Email 2 | Day 7 | "Should we remove you?" Prominent stay-subscribed button. |
| Email 3 | Day 14 | Final notice. "We're removing you tomorrow unless you click below to stay." |

**After Email 3:** Anyone who didn't engage gets removed from the active marketing list (move to a suppressed-but-not-unsubscribed segment, or fully suppress).

**Why this matters:** Continued sending to dead addresses suppresses inbox placement for the entire engaged list. The cost of NOT running a sunset flow is borne by every other subscriber.

---

## Flow 11: Replenishment

**Goal:** Capture predictable repurchases for consumable products.

**Trigger:** Placed Order, then delayed
**Delay:** Calculate consumption cycle. 30-day supply of vitamins → trigger at day 21–25. 60-day supply → trigger at day 50.
**Filter:** Filter by specific product or category to ensure consumption logic matches

**Sequence (2–3 emails):**

| Step | Timing | Content Focus |
|------|--------|---------------|
| Email 1 | ~75–80% through cycle | "Running low?" Friendly reminder. One-click reorder link. |
| Email 2 | +5–7 days if no reorder | "Don't run out." Add urgency, small incentive. |
| Email 3 | +7 days | Final reminder + stronger incentive. After this, they enter generic winback. |

**Benchmarks:** 8–15% conversion rates because timing aligns with natural repurchase cycle.

---

## Flow 12: Customer Education

**Goal:** Reduce returns, improve satisfaction, increase repeat rate.

**Trigger:** Placed Order
**Delay:** 3–5 days post-purchase

**Sequence (3–5 emails over 2–3 weeks):**

| Step | Content Focus |
|------|---------------|
| Email 1 | Basic setup / first use |
| Email 2 | Intermediate features / common use cases |
| Email 3 | Advanced tips / creative applications / community |
| Email 4 (optional) | Troubleshooting common issues |

This flow doesn't drive immediate revenue but compounds into higher LTV through satisfaction, reduced returns, and stronger reviews.

---

## Universal Flow Configuration Principles

These apply to every flow regardless of type.

**Trigger filters always include:**
- Exclude existing recipients of this flow (prevent re-entry within 30 days)
- Exclude conflicting flow membership (e.g., cart flow excludes browse flow members)
- Exclude recent purchasers when appropriate (don't promote to someone who just bought)

**Conditional splits before each email:**
- "Has placed an order since flow start?" → Yes branch exits the flow / sends post-purchase content. No branch continues.
- Skip emails in promotional sequences if the customer already converted.

**Mobile-first design:**
- Single column, narrow width (600px max)
- Tappable buttons (44px+ height)
- Large product images
- Readable body text without zoom

**Always test before activation:**
- Self-test by triggering the flow with a test profile
- Verify dynamic content (cart contents, product feeds) renders correctly
- Verify conditional logic on purchase actually exits the flow
- Check rendering on iOS Mail, Gmail mobile, Outlook desktop, dark mode

**Quarterly flow review:**
- Performance: RPR trend over last 90 days vs prior 90 days
- Creative: refresh imagery, copy, offers
- Logic: verify product references aren't pointing to discontinued SKUs

---

## Flow Underperformance Diagnostics

When a flow's RPR is below benchmark:

1. **Open rate is low** → subject line and sender name (or deliverability — check separately)
2. **Open rate normal, click rate low** → content, offer, or product mismatch
3. **Click rate normal, conversion low** → website friction (checkout, mobile UX, price shock)
4. **Volume is low** → trigger configuration or segment definition too narrow
5. **Volume normal but RPR low across the board** → audience quality (list is mostly cold) or product/market fit issue, not a flow issue

Diagnose top-down. Don't optimize copy when the real problem is that the trigger is excluding the wrong people.
