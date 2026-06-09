# 05 — Deliverability

Deliverability is the silent killer. Brands obsess over copy and offers while their emails land in spam, and no amount of creative will fix a sender reputation problem. This document covers what to set up, what to monitor, and how to remediate when things go wrong.

---

## Core Principle

**Most deliverability problems are not technical — they are list quality problems.** SPF/DKIM/DMARC must be configured correctly (table stakes), but the actual lever that moves inbox placement is **who you send to and how engaged they are**.

Gmail, Yahoo, and other inbox providers use engagement signals — opens, clicks, replies, time-in-inbox — to decide where to place future mail. Send to dead addresses, and the engaged subscribers pay the price as the whole domain's reputation decays.

---

## The Technical Foundation

These must be correctly configured. See `01-account-setup.md` for setup details. This section covers what to verify and monitor.

### SPF
- Klaviyo's sending IPs are authorized via the sending domain's SPF record
- Should pass alignment with the `From:` domain — verify in DMARC reports

### DKIM
- Klaviyo provides two CNAME records to publish in DNS
- Both must be active. Verify in DMARC monitoring tools (Postmark DMARC, Valimail, dmarcian, etc.)

### DMARC
- **Required by 2026 for any bulk sender to Gmail/Yahoo**. Configure at minimum `p=none` for monitoring, then progress to `p=quarantine` after 2–4 weeks of clean reports
- Target: `p=quarantine` or `p=reject` for production
- Monitoring: review aggregate reports weekly for first 30 days, monthly after

### BIMI (optional)
- Once DMARC is at quarantine or reject, configure BIMI to display logo in supporting inboxes (Gmail, Apple Mail, Yahoo)
- Requires a Verified Mark Certificate (VMC) for full Gmail BIMI display
- Lift is small per send but compounds at scale and adds brand polish

### Sending Domain
- Always use a dedicated subdomain (`email.brand.com`, `send.brand.com`), never the root
- Don't share a sending domain across multiple brands or accounts
- Don't send marketing from the same subdomain as transactional mail (separate to isolate reputation)

---

## Sender Reputation: How Inbox Providers Score You

Gmail and other providers maintain a reputation score for every sending domain and IP. Signals that move it:

**Positive signals:**
- High open rate (real opens, not just MPP-prefetched)
- High click rate
- High reply rate (rare but extremely positive)
- Mail moved from Promotions to Primary tab
- Mail not deleted without opening
- Subscribers added to address book

**Negative signals:**
- Spam complaints (the worst signal)
- Mail deleted without opening
- Unsubscribes
- Hard bounces
- Mail going to addresses that haven't opened in months

The reputation is **per sending domain and per IP**, so a poor month of sends can suppress placement for weeks afterward. Recovery is slow; prevention is essential.

---

## Critical Thresholds

These are the numbers Gmail and other major providers care about. Crossing them triggers placement penalties.

| Metric | Threshold | Action if Exceeded |
|--------|-----------|---------------------|
| **Spam complaint rate** | Below 0.3% always; under 0.1% is healthy | Pause sends to affected segment, audit content for misalignment with audience expectation |
| **Hard bounce rate** | Below 2% per send | Clean list, verify email capture sources |
| **Unsubscribe rate** | Below 0.2% per send (above 0.5% is a red flag) | Review send frequency, segmentation, content relevance |
| **Open rate** | Above 20% for engaged segment minimum | If below, deliverability is likely compromised already |

**Spam complaint rate above 0.3% triggers inbox placement drops at Gmail specifically.** This is a hard threshold to stay under.

---

## Inbox Placement By Provider

Industry averages (per Klaviyo and broader 2025–2026 ESP data):

- **Gmail:** ~87% inbox placement for properly configured senders
- **Outlook / Hotmail:** ~76% inbox placement (notoriously stricter)
- **Yahoo:** ~85% inbox placement
- **Apple iCloud:** ~90% inbox placement (most permissive)

If your tracked placement is significantly below these, deliverability needs work. Use a tool like GlockApps, Litmus, or Email on Acid to test placement against major providers.

---

## List Hygiene: The Real Lever

This is where deliverability is won or lost. Specific actions:

### 1. Send to engaged audiences first
Default segment for all promotional campaigns: **"Engaged in last 90 days"** (opened OR clicked any email in last 90 days). This is the baseline for protected sending. Anyone outside this segment should be receiving minimal sends.

### 2. Run a sunset flow
See `02-flow-architecture.md` Flow 10. Sunset anyone unengaged for 120+ days. Continued sending to dead addresses suppresses inbox placement for everyone.

### 3. Suppress role-based emails
`info@`, `sales@`, `noreply@`, `contact@` rarely engage and frequently trigger spam filters. Suppress at the account level.

### 4. Suppress soft-bounce accumulators
2–3 soft bounces in a 30-day window → temporary suppression. Continued sending creates hard bounces and hurts reputation.

### 5. Don't import purchased or scraped lists
Ever. Klaviyo's acceptable use policy forbids it, and the deliverability damage is severe and lasting. Spam traps end up in purchased lists and tank sender reputation in days.

### 6. Use double opt-in selectively
For acquisition sources where quality is uncertain (cold lead magnets, contests, referrals), use double opt-in to filter out fake/disinterested emails before they enter the list. For high-intent acquisition (post-purchase, on-site popup with discount), single opt-in is fine.

### 7. Verify suspect emails before send
For large list imports or any unusual acquisition source, run email verification (Prospeo, ZeroBounce, NeverBounce) before sending. Catches typos, invalid addresses, spam traps.

---

## Warm-up Protocol

When migrating to Klaviyo, sending from a new domain, or recovering from a deliverability issue:

**Week 1:**
- Send only to the most engaged segment (opened in last 30 days)
- Volume: 10–20% of normal
- Single send per day max

**Week 2:**
- Expand to opened in last 60 days
- Volume: 30–50% of normal
- 2–3 sends per week

**Week 3:**
- Expand to opened in last 90 days
- Volume: 70–80% of normal
- Approaching normal cadence

**Week 4:**
- Full engaged segment
- Full cadence
- Begin re-introducing campaigns to broader list slowly

The goal is to establish a positive engagement signal pattern with inbox providers before scaling volume. Skipping warm-up after migration is the most common cause of post-migration deliverability collapse.

---

## Diagnosing a Deliverability Problem

Symptoms that point to deliverability, not content:

- **Open rates falling progressively over 4+ weeks** despite consistent subject line quality
- **Spam complaint rate creeping above 0.2%**
- **Engaged subscribers reporting they "stopped getting emails"**
- **Reply-to inbox showing "delivered to spam" auto-replies**
- **Inbox placement test (GlockApps, etc.) shows below 80% inbox for Gmail**

When confirmed, the remediation order is:

1. **Stop the bleeding.** Cut sends to unengaged segments immediately. Send only to opened-in-last-30-days.
2. **Run a sunset flow** to remove chronic non-engagers from active sending.
3. **Audit recent acquisition sources.** Was there an import, contest, or unusual signup source that introduced low-quality addresses?
4. **Audit content.** Are recent campaigns generating disproportionate complaints? Specific subject lines or offers triggering negative response?
5. **Engage the engaged.** Run a re-engagement campaign to confirmed-engaged subscribers to rebuild positive signals.
6. **Warm-up protocol.** Re-introduce broader sending only gradually.

Recovery typically takes 4–8 weeks once root cause is identified and fixed. There is no fast fix — the inbox providers' algorithms are intentionally slow to forgive.

---

## Mobile / Apple MPP Considerations

Apple Mail Privacy Protection (MPP) artificially inflates open rates by pre-fetching email images for any Apple Mail user with Mail Privacy enabled. This means:

- **Open rate is a less reliable metric** than pre-MPP. A 50% open rate from Apple users may be 30% real opens + 20% MPP prefetch.
- **Click rate is the better engagement metric**. It's not pre-fetched and reflects real action.
- **Don't use opens alone for sunset / engagement segments.** Use clicks, or "opened OR clicked" with a meaningful click threshold.

This is why RPR (revenue per recipient) is the truth metric for any quality assessment. Opens lie. Revenue doesn't.

---

## Compliance

Compliance failures damage deliverability and create legal exposure.

**Always include in every send:**
- Physical mailing address (CAN-SPAM requirement, US)
- Visible unsubscribe link (one-click in some jurisdictions)
- Brand name and clear sender identity

**Consent collection:**
- **CAN-SPAM (US):** Opt-in not required, but unsubscribe must be honored within 10 business days
- **GDPR (EU):** Explicit opt-in required, granular consent (separate for marketing, partners, etc.), right to be forgotten
- **CASL (Canada):** Express consent required, must document consent source and timestamp
- **PIPEDA (Canada), CCPA (California):** Various data subject rights to honor

When in doubt, default to GDPR-equivalent practice globally. It's the safest standard.

**SMS specifically:**
- Express written consent required (TCPA, US)
- Document consent source and timestamp
- Honor STOP/STOPALL/HELP keywords
- One SMS within 48 hours of consent collection is the common ceiling for compliance comfort

---

## Deliverability Audit Checklist

- [ ] SPF, DKIM (both keys), DMARC configured and aligned
- [ ] DMARC at `p=quarantine` or `p=reject` (not just `p=none`)
- [ ] DMARC monitoring shows >95% alignment over last 30 days
- [ ] Sending from dedicated subdomain, not root
- [ ] Inbox placement test shows >85% inbox at Gmail
- [ ] Spam complaint rate below 0.1% (under 0.3% absolute minimum)
- [ ] Unsubscribe rate below 0.2% per send
- [ ] Sunset flow is live and removing chronic non-engagers
- [ ] Default campaign segment is "Engaged 90 days" or tighter
- [ ] Role-based emails suppressed at account level
- [ ] No purchased / scraped lists in account history
- [ ] Footer includes physical address, brand identity, unsubscribe

If any of these are missing or red, address them in this order before optimizing for revenue. Deliverability is a precondition; without it, the rest of the program can't work.
