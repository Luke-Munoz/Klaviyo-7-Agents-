# LIFECYCLE FLOW STRATEGIES & AOV CALIBRATION

This playbook defines the technical architecture of high-converting lifecycle flows and customer segment splits.

---

## 1. Average Order Value (AOV) Split Standard
* **Rule:** System-wide communication paths must segment buyers programmatically based on the active client's true purchase data.
* **Segment Split Ratio:** High-value branches must be calibrated at exactly **1.2x the client's historical AOV**.
* **Segment Branch Logic:**
  * **Low-Value Branch (< 1.2x AOV):** Education-first, cost-per-use math, core products spotlights.
  * **High-Value Branch (>= 1.2x AOV):** VIP status anchoring, premium bundle recommendations, direct-trade transparency.

---

## 2. Customer Lifetime Value (LTV) Cohorts
To optimize retention campaigns, customer bases are divided into four explicit behavioral cohorts:

1. **Bronze Cohort (LTV < 0.5x AOV):** Standard subscribers, single purchase history. Focus on repeat conversion hooks.
2. **Silver Cohort (LTV 0.5x - 1.0x AOV):** Mid-value repeaters. Focus on cross-category product education.
3. **Gold Cohort (LTV 1.0x - 1.2x AOV):** Core advocates, high-frequency purchasers. Focus on product launch early access.
4. **Platinum VIP Cohort (LTV > 1.2x AOV):** High-tier prestige buyers. Focus on subscription models and dedicated premium support.

---

## 3. High-Ticket E2E Flow Triggers
* **Welcome Series:** Triggered by "Subscribed to List". Focus on brand origin, roastery/lab-level quality standards, and product matches.
* **Abandoned Cart:** Triggered by "Started Checkout" and filtered by "Placed Order zero times since starting this flow". Calibrate branch paths using the 1.2x AOV check.
* **Customer Winback:** Triggered by "Placed Order at least once" and "zero orders in 60-90 days". Focus on new arrivals and replenishment reminders.
