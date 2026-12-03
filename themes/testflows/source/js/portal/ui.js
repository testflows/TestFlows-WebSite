/** Shared portal status UI — text messages; account Refresh button is the busy indicator. */

/**
 * @returns {HTMLButtonElement|null}
 */
function refreshButton() {
  const el = document.getElementById("portal-account-refresh");
  return el instanceof HTMLButtonElement ? el : null;
}

/**
 * Drive the account Refresh control as the busy indicator (spin / green).
 * @param {boolean} busy
 */
export function setRefreshBusy(busy) {
  const btn = refreshButton();
  if (!btn) return;
  btn.classList.toggle("is-busy", busy);
  btn.disabled = busy;
  btn.setAttribute("aria-busy", busy ? "true" : "false");
}

/**
 * @param {HTMLElement|null} el
 * @param {string} message
 * @param {"ok"|"err"|"info"|""} [kind]
 */
export function setStatus(el, message, kind) {
  // A status is how an operation ended: the busy dialog it ran under closes.
  hideBusy();
  setRefreshBusy(false);
  writeStatus(el, message, kind);
}

/**
 * Write a status from work running in the background, such as a poll of an
 * order: it closes no busy dialog and stops no Refresh, which belong to
 * whatever operation the person runs meanwhile.
 * @param {HTMLElement|null} el
 * @param {string} message
 * @param {"ok"|"err"|"info"|""} [kind]
 */
export function noteStatus(el, message, kind) {
  writeStatus(el, message, kind);
}

/** The status field's text and kind. The field is a live region, so a screen
 *  reader reads each outcome. */
function writeStatus(el, message, kind) {
  if (!el) return;
  el.setAttribute("role", "status");
  el.setAttribute("aria-live", "polite");
  el.removeAttribute("aria-label");
  el.classList.remove(
    "portal-status--ok",
    "portal-status--err",
    "portal-status--info",
    "portal-status--busy"
  );
  if (!message) {
    el.replaceChildren();
    el.textContent = "";
    el.hidden = true;
    return;
  }
  el.replaceChildren();
  el.textContent = message;
  el.hidden = false;
  if (kind) {
    el.classList.add(`portal-status--${kind}`);
  }
}

/**
 * Busy status label. Docked account toolbar uses the Refresh icon; everything
 * else (login/signup/modals) gets an inline spinner in the status field.
 * @param {HTMLElement|null} el
 * @param {string} [label] e.g. "Sending a code"
 */
export function showSpinner(el, label) {
  const text = label || "Working";
  const docked = Boolean(el?.classList.contains("portal-status--dock"));
  if (el) {
    el.classList.remove("portal-status--ok", "portal-status--err");
    el.replaceChildren();
    if (!docked) {
      const spin = document.createElement("span");
      spin.className = "portal-status-spinner";
      spin.setAttribute("aria-hidden", "true");
      el.append(spin);
    }
    const labelEl = document.createElement("span");
    labelEl.textContent = text;
    el.append(labelEl);
    el.hidden = false;
    el.classList.add("portal-status--info", "portal-status--busy");
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    el.setAttribute("aria-label", text);
  }
  // Don't spin the page Refresh control for modal-local busy states.
  setRefreshBusy(docked);
}

/** The open busy dialog: its element and the timer counting its seconds. */
let busy = null;
const BUSY_TICK_MS = 1000;

/**
 * Show a dialog while an operation the person started runs: sending a code,
 * opening Stripe, revoking a token. A spinner, `label`, and the seconds since
 * it began. The page behind cannot be used until it closes. It closes on the
 * next setStatus, which says how the operation ended, or on hideBusy. A list
 * loading on the account page is not an operation: it keeps the Refresh icon.
 * @param {string} label e.g. "Sending a code"
 */
export function showBusy(label) {
  hideBusy();
  const root = document.createElement("div");
  root.className = "portal-modal portal-busy";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-labelledby", "portal-busy-title");
  const backdrop = document.createElement("div");
  backdrop.className = "portal-modal-backdrop";
  const card = document.createElement("div");
  card.className = "portal-modal-card portal-busy-card";
  const row = document.createElement("div");
  row.className = "portal-busy-row";
  const spin = document.createElement("span");
  spin.className = "portal-busy-spinner";
  spin.setAttribute("aria-hidden", "true");
  const title = document.createElement("h2");
  title.id = "portal-busy-title";
  title.textContent = label;
  title.tabIndex = -1;
  row.append(spin, title);
  const elapsed = document.createElement("p");
  elapsed.className = "portal-step-elapsed";
  elapsed.setAttribute("aria-hidden", "true");
  card.append(row, elapsed);
  root.append(backdrop, card);
  // Everything else on the page is inert while the operation runs: Tab and
  // Enter cannot reach a Refresh, a nav link or another operation's button.
  const inerted = [...document.body.children].filter((el) => !el.inert);
  inerted.forEach((el) => {
    el.inert = true;
  });
  document.body.append(root);
  const prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  title.focus();
  const started = Date.now();
  const tick = () => {
    elapsed.textContent = `${Math.floor((Date.now() - started) / 1000)}s`;
  };
  tick();
  busy = { root, title, label, inerted, prevFocus, timer: setInterval(tick, BUSY_TICK_MS) };
}

/** Say what the open busy dialog is doing now, its seconds still counting:
 *  the proof of work starting under a request, for one.
 *  @param {string} label */
export function updateBusy(label) {
  if (busy) busy.title.textContent = label;
}

/** Put back the label the busy dialog opened with: the proof of work is
 *  solved and the request it was for is sent. */
export function resumeBusy() {
  if (busy) busy.title.textContent = busy.label;
}

/** What the busy dialog says while a request's proof of work is solved. */
export const POW_LABEL = "Solving the anti-spam puzzle";

/** Close the busy dialog, if one is open, and give focus back. */
export function hideBusy() {
  if (!busy) return;
  const { root, timer, inerted, prevFocus } = busy;
  busy = null;
  clearInterval(timer);
  root.remove();
  inerted.forEach((el) => {
    el.inert = false;
  });
  // After the operation's own finally, which enables its button again.
  setTimeout(() => restoreFocus(prevFocus), 0);
}

/** Focus `el` again when it is still usable and not behind an open modal;
 *  else the first control of the modal that is open. Focus the page moved
 *  itself, to the next step's field for one, stays where it is. */
function restoreFocus(el) {
  if (busy) return;
  const current = document.activeElement;
  if (current && current !== document.body) return;
  const modal = [...document.querySelectorAll(".portal-modal:not([hidden])")].pop();
  const usable =
    el &&
    document.contains(el) &&
    !el.disabled &&
    el.getClientRects().length > 0 &&
    (!modal || modal.contains(el));
  if (usable) {
    el.focus();
    return;
  }
  if (modal) {
    const first = modal.querySelector(
      "input:not([disabled]):not([hidden]), button:not([disabled]):not([hidden])"
    );
    if (first instanceof HTMLElement) first.focus();
  }
}

// A page the browser restores from its back/forward cache comes back as it
// was left: an operation that navigated away left its dialog open.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) hideBusy();
});
