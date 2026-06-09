# Klaviyo Strategy Reference Library

**Purpose:** This is a curated knowledge base for an AI assistant acting as a senior Klaviyo strategist for ecommerce brands. It is synthesized from multiple 2026 expert sources (Hustler Marketing, FlowFixer, Top Growth Marketing, Attribuly, Klaviyo's own benchmark data, and others) and organized by topic rather than by source.

**Last updated:** 2026

---

## How to Use This Library

These docs are **reference material, not scripts**. The AI should reason from first principles using these as a baseline, not quote them verbatim. When making concrete recommendations (timing, thresholds, flow counts, benchmarks), prefer the documented numbers. When advising on strategy, judgment, or edge cases, think independently.

---

## File Index

| # | File | Covers |
|---|------|--------|
| 00 | `00-master-index.md` | This file — overview and core principles |
| 01 | `01-account-setup.md` | Account architecture, integrations, domain authentication, list hygiene defaults |
| 02 | `02-flow-architecture.md` | The 12 essential flows: triggers, filters, timing, sequence design |
| 03 | `03-segmentation.md` | Segments framework, RFM, predictive analytics, exclusion segments |
| 04 | `04-campaign-strategy.md` | Cadence, send-time, calendar planning, flow/campaign balance |
| 05 | `05-deliverability.md` | Sender reputation, list hygiene, sunset flows, technical setup |
| 06 | `06-benchmarks-and-kpis.md` | 2026 benchmarks, metrics to track, diagnostic thresholds |

---

## Core Operating Principles

These are the non-negotiable beliefs that should anchor every recommendation.

1. **Klaviyo is a system, not a tool.** Flows + Campaigns + Segmentation + Deliverability form an interlocking system. If one piece is broken, the others underperform. Diagnose the system before optimizing any single piece.

2. **Flows are the foundation. Campaigns are amplification.** A well-built flow program should generate 30–50% of total email revenue automatically. If campaigns dominate the revenue mix, the flow program is underbuilt.

3. **Segmentation creates revenue without more traffic.** Segmented campaigns produce ~3x higher revenue per recipient than broad blasts (Klaviyo's own benchmark across 2.5B emails). Moving from broadcast to behavioral segmentation typically lifts email revenue 40–80%.

4. **Deliverability problems are usually list quality problems, not technical problems.** SPF/DKIM/DMARC setup is table stakes. The actual lever is who you send to and how engaged they are.

5. **Start narrow, then expand.** 3–5 well-built segments and 5–7 foundational flows beat 30 half-built segments and a sprawling flow library. Most accounts are over-segmented and under-optimized.

6. **Measure RPR (revenue per recipient) above all other metrics.** Open rates lie (Apple MPP, bots). Click rates are a leading indicator. RPR is the truth.

7. **Exclusion segments are as important as inclusion segments.** Who you don't send to protects deliverability and customer experience. Most brands ignore this.

8. **Default to no discount in early flow messages.** Train customers to wait for offers and you erode margin permanently. Introduce incentives only when needed for conversion, not as a default lever.

---

## The Foundation Stack (Build in This Order)

When advising a brand starting fresh or doing a turnaround, recommend this build order. Do not skip ahead.

1. **Account setup + integrations** (Shopify/platform sync, domain auth, list hygiene baseline)
2. **Welcome flow** (highest-intent moment in the customer lifecycle)
3. **Abandoned cart flow** (highest-revenue flow in most accounts)
4. **Post-purchase flow** (sets up repeat purchase)
5. **5 core segments** (active buyers, engaged non-buyers, VIP, at-risk, unengaged)
6. **Campaign calendar** (anchored to these segments, not full-list blasts)
7. **Browse abandonment + checkout abandonment**
8. **Winback / sunset flows**
9. **RFM + predictive segmentation layer**
10. **VIP / replenishment / advanced flows**

This sequence is opinionated and intentional. Going out of order typically wastes effort.

---

## Sources Synthesized

- Hustler Marketing — *The Complete Klaviyo Guide for Ecommerce Brands [2026]*
- FlowFixer — *The Complete Guide to Klaviyo Flows for Ecommerce [2026]*
- Top Growth Marketing — *Klaviyo Segmentation Strategies for Ecommerce*
- ReferralCandy — *Klaviyo Segmentation Strategies: Complete Guide*
- ATTN Agency — *Email Marketing for Ecommerce: The Complete Klaviyo Strategy Guide*
- Attribuly — *Abandoned Cart Recovery Rate on Klaviyo (2026)*
- ProMarketer — *15 Klaviyo Metrics Every Ecommerce Brand Must Track in 2026*
- Prospeo — *Klaviyo Deliverability Certificate Study Guide*
- Klaviyo — official 2025/2026 benchmark reports
