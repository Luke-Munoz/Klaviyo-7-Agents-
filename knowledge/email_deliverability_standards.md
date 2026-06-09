# EMAIL DELIVERABILITY & PREMIUM COPYWRITING STANDARDS

This playbook contains structural mandates to ensure inbox placement, bypass modern spam-filter algorithms, and uphold high brand reputations.

---

## 1. Forbidden Spam Trigger Vocabulary
To safeguard IP reputations and maximize open velocities, certain high-risk, spam-prone words are strictly forbidden. The system must programmatically scan all copy files and sanitize them using premium, value-driven alternatives:

| Spam Trigger Word | Premium Replacement Alternative |
| :--- | :--- |
| **cheap** | affordable / high-value / premium edition |
| **buy** | invest / secure / reserve |
| **free gift** | complimentary addition / bonus premium |
| **guarantee** | absolute assurance / verified proof |
| **spam** | high-frequency messaging / system alerts |

---

## 2. Text-to-Image Ratio Rules
* **Mandate:** All HTML email templates must maintain a balanced **60:40 text-to-image ratio**.
* **Rationale:** Image-only or single-image emails are heavily filtered by Gmail's "Promotions" and spam filters. A strong baseline of raw, semantic text ensures high delivery rates.

---

## 3. Dynamic SPF, DKIM, and DMARC Verification
* **Mandate:** Before dispatching campaigns, the dispatcher must audit DNS records to verify that SPF, DKIM, and DMARC are fully authenticated for the client's sending domain.
* **Failure Guard:** Unauthenticated domains must be flagged as "High Deliverability Risk" and restricted from campaign launches.

---

## 4. Subject Line Optimization
* **Directives:**
  * Keep subject lines under **60 characters** for mobile clipping optimization.
  * Avoid excessive capitalization (e.g. "BUY NOW") or multiple exclamation marks (e.g. "!!!").
  * Leverage personalized tags (e.g. `{{ person.first_name|default:'' }}`) to spike open rates.
