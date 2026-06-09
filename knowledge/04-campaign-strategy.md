# 04 — Campaign Strategy

Campaigns are the time-based, marketer-scheduled layer of Klaviyo. Flows handle behavior; campaigns handle calendar. The two work together — neither replaces the other.

---

## Core Principle

If flows are working correctly (30–50% of email revenue), campaigns should be the **amplification** layer, not the primary revenue driver. Brands whose revenue comes mostly from campaigns have an underbuilt flow program. The right ratio is roughly:

- **Flows:** 30–50% of email revenue
- **Campaigns:** 50–70% of email revenue
- Combined, email + SMS should typically drive 25–40% of total ecommerce revenue for a healthy brand

Campaigns create spikes. Flows create consistency. If flows aren't built correctly, no campaign cadence will save the program.

---

## Campaign Types

Group campaigns by purpose. Mixing purposes within a single send hurts performance.

### Promotional
Sales, discount-led messaging, time-limited offers. High conversion but heavy on margin and list fatigue if overused.

### Product Launch
New arrivals, restocks at scale, collection launches. Conversion-focused but with a discovery angle.

### Editorial / Content
Brand stories, founder voice, behind-the-scenes, education. Builds equity. Doesn't convert as well per send but improves long-term engagement and reduces unsubscribes.

### Lifecycle / Triggered Campaign
Segment-targeted broadcasts — e.g., "Email all VIPs about this exclusive drop." Not a flow (one-time), but to a defined segment, not the full list.

### Re-Engagement
Targeted at the at-risk or unengaged segment. Stronger offers, "are you still with us" framing.

---

## Cadence

The right send frequency depends on list engagement, category, and stage. Defaults to anchor on:

| List Stage | Sends Per Week | Notes |
|------------|----------------|-------|
| New/small list (<10K), early stage | 2–3 | Build engagement habits without overwhelming |
| Established (10K–100K), healthy engagement | 3–5 | Standard DTC cadence |
| Large (100K+), strong engagement | 4–7 | Higher cadence works if engagement metrics support it |
| Declining engagement / deliverability concerns | Reduce until recovered | More is not better when the list is decaying |

**The rule:** cadence is downstream of engagement. If open rates and click rates are healthy, increase cadence. If they're declining, cut sends and tighten segmentation. Send frequency is the lever, not the goal.

**By segment:**
- VIP / Active Buyers: 3–5 per week
- Engaged Non-Buyers: 2–3 per week
- General engaged list: 2–4 per week
- Unengaged: 1 per month maximum

---

## Campaign Calendar Structure

A healthy campaign calendar isn't built reactively. Plan in a recurring rhythm:

**Weekly skeleton:**
- 1 promotional / offer-led send
- 1 product / launch / restock send
- 1 editorial / content / brand send
- (Optional) 1 segment-targeted send (VIP, category-specific, etc.)

**Monthly:**
- Major launch or seasonal moment (anchor campaign)
- VIP-only send (24–48h exclusive window)
- Re-engagement send to at-risk segment

**Quarterly:**
- Sunset / list cleanup campaign cycle (see Flow 10 plus a paired campaign)
- Performance review: which segments and content types drove RPR?

**Annual moments to plan in advance:**
- Black Friday / Cyber Monday (BFCM)
- Holiday gifting (Nov–Dec)
- New Year / Q1 resolution moments (Jan)
- Memorial Day / Independence Day (US summer sales)
- Mother's Day / Father's Day
- Back to school (Aug–Sep)
- Brand birthday / anniversary

Plan major moments 6–8 weeks out at minimum. The brands that win BFCM do not start planning in November.

---

## Send Time

Two approaches; Smart Send Time is usually the best default.

**Smart Send Time (Klaviyo's built-in optimizer):** Klaviyo analyzes each recipient's open patterns and sends at their individual peak engagement time. Works well for lists with sufficient history.

**Manual send time:** Set a single send time based on aggregate data for the list.
- General default: Tuesday–Thursday, 10am or 4pm local time
- Promotional / offer: morning sends (9–11am) typically outperform afternoon
- Editorial / content: evenings (6–8pm) often work better

**Important:** Day-of-week and time-of-day effects are smaller than most marketers think. Subject line, segment, and offer matter 10x more than send time. Don't over-optimize this.

---

## Subject Lines

The most impactful single element of any campaign. Test continuously.

**Patterns that work:**
- **Specificity over hype** — "20% off the new linen collection (ends Sunday)" > "Big sale this week!"
- **Curiosity gap** — opens that don't give away the content. Use sparingly; over-clickbait erodes trust.
- **Personalization** — first name, last category browsed, or location. Use real personalization, not "Hey {{first_name|default:'friend'}}".
- **Numbers and time-bounds** — "48 hours only", "3 left in your size", "$42 off"
- **Direct value statements** — "Free shipping today" doesn't need clever framing

**Emoji:** Test, don't assume. Performance is category- and audience-specific. Don't lead with emoji as a substitute for compelling copy.

**Preview text:** Treat as the second subject line. Most marketers waste this slot.

---

## A/B Testing

Klaviyo allows splits on subject line, send time, content, and from name.

**Priority order for testing (highest impact first):**
1. **Subject line** — biggest impact on open rate, easy to test, fast to learn
2. **Offer structure** — percent off vs free shipping vs BOGO vs gift with purchase
3. **From name** — "Brand" vs "Founder Name from Brand" vs "Sarah at Brand"
4. **Send time** — only worth testing once everything above is optimized
5. **Content / layout** — long vs short, single vs multi-product, GIF vs static

**Statistical significance:** Test on 20–30% of the list across both variants, hold for 4 hours, send the winner to remaining 70–80%. For small lists (<5K), tests rarely reach significance — focus on subject line tests over weeks of campaigns, not single A/B splits.

**Don't test more than one variable at a time.** Multivariate tests look smart and yield unactionable results.

---

## Personalization Within Campaigns

Personalization isn't "Hi {{first_name}}." Real personalization is:

- **Dynamic product recommendations** by category affinity or browse history
- **Conditional content blocks** showing different content to VIP vs new vs engaged segments within the same send
- **Geographic content** (regional shipping times, location-specific offers)
- **Behavioral references** ("you viewed X last week — it's back in stock")

Klaviyo's dynamic blocks let one campaign serve multiple variants based on profile properties. This is more efficient than building five parallel campaigns for five segments — but only when the variants are meaningfully different.

---

## Flow / Campaign Coordination

The biggest coordination problem is over-sending — customers in multiple flows AND campaigns receiving 5+ emails in a single day.

**Rules to maintain:**

1. **Smart Sending stays on** (default 16-hour window). This prevents most overlap.
2. **Suppress active flow members from broadcast campaigns** — build an "Active Flow Members" exclusion segment and apply it to every promo campaign.
3. **During major campaign moments (BFCM, big launches), pause or throttle non-essential flows** — particularly cross-sell, education, and replenishment. Keep cart abandonment, browse abandonment, and welcome (they capture immediate intent).
4. **Don't run promotional campaigns to customers currently in winback** — the offer in the flow will conflict with the offer in the campaign and train them to wait.

---

## Promotional Strategy

**The discount trap:** Constant discounts train customers to wait for the next sale. Margin and brand equity both erode. Avoid:

- Sitewide discounts more than 2–3x per year (BFCM, anniversary, end-of-season)
- Discounts in welcome flow email 1 by default (it's fine to use one, but it should feel like an exception, not the standard)
- Stacking discounts (loyalty + promo + free shipping = no margin left)

**Instead:**
- **Tiered offers** ("$10 off $50, $30 off $150") to lift AOV
- **Free shipping thresholds** instead of percent-off (preserves perception of full price)
- **Bundles** at a combined price that feels like a deal but maintains margin
- **Gift with purchase** instead of discount (cost less than the equivalent % off)
- **Time-limited exclusive access** for VIPs (no discount needed)

---

## Campaign Performance Diagnostics

When a campaign underperforms:

| Symptom | Likely Cause |
|---------|--------------|
| Low open rate | Subject line, sender name, or deliverability (check engagement segment first) |
| Open rate normal, low click | Content or offer not compelling, or visual hierarchy unclear |
| Click rate normal, low conversion | Site/checkout friction, or audience mismatch |
| All metrics low | Wrong segment — audience and offer don't match |
| Spike in unsubscribes | Frequency or audience fatigue (excluded recent-receivers?) |
| Spike in spam complaints | Either deliverability problem OR offended an audience expecting different content |

The pattern of failure tells you what to fix. Don't tweak copy when the real problem is targeting.

---

## Campaign Audit Checklist

When reviewing a campaign program:

- [ ] Sending to segments, not the full list, on most campaigns
- [ ] Exclusion segments applied to promotional sends
- [ ] At least one segment-targeted send per week (not just full-list broadcasts)
- [ ] Subject lines varied (not the same pattern every send)
- [ ] Cadence supported by engagement metrics (not declining)
- [ ] Promotional sends balanced with editorial/content
- [ ] Smart Send Time enabled, or send time tested
- [ ] Calendar planned 4–8 weeks out
- [ ] Major moments (BFCM, holidays) have dedicated campaign plans

If most boxes are unchecked, the campaign program is being run reactively. That's the actual problem to fix — strategy precedes execution.
