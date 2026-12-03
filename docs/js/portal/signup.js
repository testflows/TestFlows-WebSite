import { signupStart, termsCurrent, ApiError } from "./api.js?v=7bee27897828";
import { looksLikeEmail } from "./errors.js?v=7bee27897828";
import { isSignedIn } from "./session.js?v=7bee27897828";
import { token as turnstileToken } from "./turnstile.js?v=7bee27897828";
import { setStatus } from "./ui.js?v=7bee27897828";

const ACCOUNT_HREF = "/machine/portal/account/";
const LOGIN_HREF = "/machine/portal/login/";
const TICK_MS = 1000;
// How long the dialog shows its last state before it closes.
const FINISH_MS = 1200;
// The service's code for a signup whose Turnstile token it did not pass.
const VERIFICATION_REQUIRED = "signup_verification_required";

function $(id) {
  return document.getElementById(id);
}

/**
 * The dialog that shows a signup's steps while it runs: checking the
 * browser, the proof of work, sending the link. Each step is waiting,
 * active, done or failed, and the time since the start counts up.
 */
class Progress {
  constructor() {
    this.root = $("portal-signup-modal");
    this.started = 0;
    this.timer = 0;
  }

  open(email) {
    this.root.querySelectorAll(".portal-step").forEach((li) => {
      li.dataset.state = "waiting";
    });
    $("portal-signup-modal-title").textContent = "Sending your signup link";
    $("portal-signup-modal-to").textContent = `To ${email}`;
    this.note("");
    formLocked(true);
    this.root.hidden = false;
    // Focus moves into the dialog, so a keyboard and a screen reader follow it.
    $("portal-signup-modal-title").setAttribute("tabindex", "-1");
    $("portal-signup-modal-title").focus();
    this.started = Date.now();
    this.tick();
    this.timer = setInterval(() => this.tick(), TICK_MS);
  }

  tick() {
    const seconds = Math.floor((Date.now() - this.started) / 1000);
    $("portal-signup-modal-elapsed").textContent = `${seconds}s`;
  }

  /** @param {"check"|"work"|"send"} name @param {"active"|"done"|"failed"} state */
  step(name, state) {
    const li = this.root.querySelector(`.portal-step[data-step="${name}"]`);
    if (li) li.dataset.state = state;
  }

  /** The step in progress, if any. */
  active() {
    const li = this.root.querySelector('.portal-step[data-state="active"]');
    return li ? li.dataset.step : null;
  }

  note(text) {
    const el = $("portal-signup-modal-note");
    el.textContent = text;
    el.hidden = !text;
  }

  /** Stop the clock, show `title` for a moment, so the last step is seen
   *  to finish, and close: the page then shows the outcome. */
  async finish(title) {
    clearInterval(this.timer);
    $("portal-signup-modal-title").textContent = title;
    await new Promise((resolve) => setTimeout(resolve, FINISH_MS));
    this.root.hidden = true;
    formLocked(false);
  }
}

/** Lock the form while a signup runs: Enter in the field behind the dialog
 *  must not start a second one. */
function formLocked(locked) {
  for (const id of ["portal-signup-email", "portal-signup-terms", "portal-signup-submit"]) {
    const el = $(id);
    if (el) el.disabled = locked;
  }
}

const progress = new Progress();

/** The page after a link was sent: the form gives way to what comes next. */
function showSent(email) {
  setStatus($("portal-signup-status"), `Check ${email} for a link.`, "ok");
  const done = $("portal-signup-done");
  if (done) done.hidden = false;
  const form = $("portal-signup-form");
  if (form) form.hidden = true;
  const foot = $("portal-signup-foot");
  if (foot) foot.hidden = true;
  // The form and the dialog are gone: focus goes to what comes next.
  const next = done && done.querySelector(".btn");
  if (next) next.focus();
}

/** The form's own check, before anything is asked of the service. */
function formError(email) {
  const terms = $("portal-signup-terms");
  if (!terms || !terms.checked) return "Accept the Terms of Service to create an account.";
  if (!email) return "Enter your email.";
  if (!looksLikeEmail(email)) return "Enter a valid email address.";
  return "";
}

async function onSubmit(event) {
  event.preventDefault();
  const emailInput = $("portal-signup-email");
  const status = $("portal-signup-status");
  const email = (emailInput && emailInput.value.trim()) || "";
  const problem = formError(email);
  if (problem) {
    setStatus(status, problem, "err");
    return;
  }
  setStatus(status, "");
  progress.open(email);
  try {
    progress.step("check", "active");
    // The version the page was read under is the one accepted: a newer one is
    // refused by the service, and the page says so.
    const version = await termsCurrent();
    const check = await turnstileToken($("portal-signup-turnstile"), () =>
      progress.note("Cloudflare asks you to confirm you are a person. Click the box above."),
    );
    progress.note("");
    progress.step("check", "done");
    progress.step("work", "active");
    await signupStart(email, version, check, {
      onSolved: () => {
        progress.step("work", "done");
        progress.step("send", "active");
      },
    });
    progress.step("work", "done");
    progress.step("send", "done");
    await progress.finish("Link sent");
    showSent(email);
  } catch (err) {
    const failed = progress.active();
    if (failed) progress.step(failed, "failed");
    await progress.finish("No link was sent");
    setStatus(status, `No link was sent. ${failureText(err)}`, "err");
    const button = $("portal-signup-submit");
    if (button) button.focus();
  }
}

/**
 * What a failed signup tells the person. The service's refusal of a token
 * says to sign up in a browser, for a client; on this page it means
 * Cloudflare did not confirm the browser. A failed fetch is a TypeError
 * whose text names the browser's internals.
 */
function failureText(err) {
  if (err instanceof ApiError) {
    if (err.data && err.data.code === VERIFICATION_REQUIRED) {
      return "Cloudflare could not confirm this browser. Try again, or write to support@testflows.com.";
    }
    return err.message;
  }
  if (err instanceof Error && !(err instanceof TypeError)) {
    return err.message;
  }
  return "Could not reach the service. Try again shortly.";
}

function init() {
  if (isSignedIn()) {
    window.location.replace(ACCOUNT_HREF);
    return;
  }
  const form = $("portal-signup-form");
  if (form) form.addEventListener("submit", onSubmit);
  const loginLink = $("portal-signup-login-link");
  if (loginLink) loginLink.href = LOGIN_HREF;
  // machine account signup --email opens this page with the address given.
  const given = new URLSearchParams(window.location.search).get("email");
  const emailInput = $("portal-signup-email");
  if (given && emailInput && !emailInput.value) emailInput.value = given;
}

init();
