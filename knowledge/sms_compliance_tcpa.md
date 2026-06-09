# SMS COMPLIANCE & LEGAL SAFETY PLAYBOOK (TCPA & CTIA STANDARDS)

This playbook establishes the strict system-wide constraints governing all programmatic SMS copywriting and message dispatching systems.

---

## 1. SMS Opt-Out Mandate (Consent & Revocation)
* **Rule:** Every customer-facing SMS copy block drafted must explicitly contain case-insensitive opt-out instructions to keep the channel compliant with US regulations.
* **Keywords:** Must include `STOP` or `OPTOUT`.
* **Standard Injected Footer:** `"Reply STOP to opt out"`
* **Action Guard:** If a drafted message lacks this footer, the Compliance Auditor node must intercept the text and programmatically append the standard footer.

---

## 2. TCPA Quiet Hours Compliance
* **Rule:** Text messages are strictly prohibited from executing during high-risk local times in the recipient's timezone.
* **Prohibited Window:** `9:00 PM` to `8:00 AM` in the recipient's local timezone.
* **Active Override Policy:** If a delivery time falls in this window, the scheduler is overruled. The delivery must be shifted to a high-engagement, legally safe daytime window calibrated exactly at **2:30 PM local standard time**.

---

## 3. Channel Collision Filtering
* **Rule:** Overlapping messages to an identical subscriber profile must have a safety separation buffer.
* **Separation Buffer:** A minimum **>24-hour separation buffer** must be maintained between any Email and SMS communications hitting the same profile.
* **Quiet-Out Action:** If a collision is scheduled within a rolling 12-hour window, the system must trigger an automatic self-correction delay extension.

---

## 4. Message Frequency Cap
* **Rule:** Programmatic exclusions must suppress dispatches to avoid subscriber fatigue and carrier spam flags.
* **Exclusion Limits:**
  * No more than **2 total messages** (email + SMS combined) inside any sliding 24-hour block.
  * No more than **1 SMS message** inside any sliding 24-hour block.
