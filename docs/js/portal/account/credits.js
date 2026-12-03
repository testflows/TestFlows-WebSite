import { compactDatetime, credits, renews } from "./format.js?v=dea44fb87756";

/**
 * @param {HTMLElement} panel
 * @param {Record<string, unknown>} account
 */
export function renderCredits(panel, account) {
  const resetsAt = account.credit_resets_at
    ? String(account.credit_resets_at)
    : "";
  const included = credits(Number(account.plan_balance_micros) || 0, 3);
  const usage = credits(Number(account.usage_credit_balance_micros) || 0, 3);
  const maxUsage = credits(Number(account.max_usage_credit_micros) || 0, 3);

  panel.replaceChildren();
  const head = document.createElement("header");
  head.className = "portal-panel-header";
  const h2 = document.createElement("h2");
  h2.textContent = "Credits";
  const p = document.createElement("p");
  p.textContent = "Plan credits and usage credits.";
  head.append(h2, p);
  panel.append(head);

  const grid = document.createElement("div");
  grid.className = "portal-credit-cards";

  const cardIncluded = document.createElement("article");
  cardIncluded.className = "portal-credit-card";
  const h3a = document.createElement("h3");
  h3a.textContent = "Plan credits";
  const va = document.createElement("p");
  va.className = "portal-credit-balance";
  va.textContent = included;
  const na = document.createElement("p");
  na.className = "portal-muted";
  const freeUntil =
    account.tier === "free" && account.free_credits_until
      ? String(account.free_credits_until)
      : "";
  na.textContent = !resetsAt
    ? "Period end unavailable"
    : renews(resetsAt, freeUntil)
      ? `Expires ${compactDatetime(resetsAt)}`
      : `Expires ${compactDatetime(resetsAt)}. Free includes no more plan credits after it.`;
  cardIncluded.append(h3a, va, na);

  const cardUsage = document.createElement("article");
  cardUsage.className = "portal-credit-card";
  const h3b = document.createElement("h3");
  h3b.textContent = "Usage credits";
  const vb = document.createElement("p");
  vb.className = "portal-credit-balance";
  vb.textContent = usage;
  const nb = document.createElement("p");
  nb.className = "portal-muted";
  nb.textContent = `${maxUsage} max · Does not expire`;
  cardUsage.append(h3b, vb, nb);

  grid.append(cardIncluded, cardUsage);
  panel.append(grid);
}
