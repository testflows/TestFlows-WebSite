import { loginStart, loginVerify, ApiError } from "./api.js?v=7bee27897828";
import { looksLikeEmail } from "./errors.js?v=7bee27897828";
import { getEmail, isSignedIn, setSession } from "./session.js?v=7bee27897828";
import { POW_LABEL, resumeBusy, setStatus, showBusy, updateBusy } from "./ui.js?v=7bee27897828";

const ACCOUNT_HREF = "/machine/portal/account/";
const SIGNUP_HREF = "/machine/portal/signup/";

function $(id) {
  return document.getElementById(id);
}

function setBusy(busy) {
  const buttons = document.querySelectorAll(
    ".portal-form button[type='submit'], #portal-login-resend"
  );
  buttons.forEach((b) => {
    b.disabled = busy;
  });
  const inputs = document.querySelectorAll(".portal-form input");
  inputs.forEach((i) => {
    i.disabled = busy;
  });
}

function showCodeStep() {
  const emailStep = $("portal-login-email-step");
  const codeStep = $("portal-login-code-step");
  const foot = $("portal-login-foot");
  if (emailStep) emailStep.hidden = true;
  if (codeStep) codeStep.hidden = false;
  if (foot) foot.hidden = true;
  const code = $("portal-login-code");
  if (code) {
    code.value = "";
    code.focus();
  }
}

/** The busy dialog says so when a request's proof of work starts. */
function onPow() {
  updateBusy(POW_LABEL);
}

/**
 * @param {boolean} [resend]
 */
async function sendCode(resend = false) {
  const emailInput = $("portal-login-email");
  const status = $("portal-login-status");
  const email = (emailInput && emailInput.value.trim()) || "";
  if (!email) {
    setStatus(status, "Enter your email.", "err");
    return;
  }
  if (!looksLikeEmail(email)) {
    setStatus(status, "Enter a valid email address.", "err");
    return;
  }
  setBusy(true);
  showBusy(resend ? "Resending code" : "Sending a code");
  try {
    await loginStart(email, onPow, resumeBusy);
    setStatus(
      status,
      resend
        ? `New code sent to ${email}.`
        : `Check ${email} for a sign-in code.`,
      "ok"
    );
    // Enabled first: a disabled code field cannot take focus.
    setBusy(false);
    showCodeStep();
  } catch (err) {
    const msg =
      err instanceof ApiError
        ? err.message
        : "Could not reach the service. Try again shortly.";
    setStatus(status, msg, "err");
  } finally {
    setBusy(false);
  }
}

async function onEmailSubmit(event) {
  event.preventDefault();
  await sendCode(false);
}

async function onResend() {
  await sendCode(true);
}

async function onCodeSubmit(event) {
  event.preventDefault();
  const emailInput = $("portal-login-email");
  const codeInput = $("portal-login-code");
  const status = $("portal-login-status");
  const email = (emailInput && emailInput.value.trim()) || "";
  const code = (codeInput && codeInput.value.trim()) || "";
  if (!code) {
    setStatus(status, "Enter the code from your email.", "err");
    return;
  }
  setBusy(true);
  showBusy("Verifying code");
  try {
    const auth = await loginVerify(email, code, onPow, resumeBusy);
    // The API set the HttpOnly session cookie; store only the local UI hint.
    setSession(email, auth.expires_at);
    window.location.href = ACCOUNT_HREF;
  } catch (err) {
    const msg =
      err instanceof ApiError
        ? err.message
        : "Could not reach the service. Try again shortly.";
    setStatus(status, msg, "err");
  } finally {
    setBusy(false);
  }
}

// Notes shown after a machine-api confirm link redirects back here. Each value is
// [message(addr), level]; addr is the account email when the redirect carries it.
const SIGNUP_STATUS = {
  activated: [
    (a) =>
      a
        ? `Your account ${a} is activated. Sign in below to continue.`
        : "Your account is activated. Sign in below to continue.",
    "ok",
  ],
  reopened: [
    (a) =>
      a
        ? `Welcome back, ${a}. Sign in below to continue.`
        : "Welcome back. Sign in below to continue.",
    "ok",
  ],
  invalid: [() => "That activation link is invalid or expired. Sign up again.", "err"],
  full: [() => "This email domain has reached its account limit.", "err"],
  error: [() => "Couldn't finish activation. Open the link again in a moment.", "err"],
};

const EMAIL_STATUS = {
  changed: [
    (a) =>
      a
        ? `Your email is changed to ${a}. Sign in with your new address.`
        : "Your email is changed. Sign in with your new address.",
    "ok",
  ],
  taken: [() => "That address is already in use. Change it again from your account.", "err"],
  full: [() => "This email domain has reached its account limit.", "err"],
  invalid: [() => "That confirmation link is invalid or expired.", "err"],
  error: [() => "Couldn't update your email. Open the link again in a moment.", "err"],
};

/** Read ?<param>=<outcome> (+ optional ?addr=email) from a confirm redirect: show
 *  the note, pre-fill the email field, and scrub the params. */
function showConfirmStatus(param, statusMap) {
  const params = new URLSearchParams(window.location.search);
  const outcome = params.get(param);
  if (!outcome) return;
  const addr = params.get("addr") || "";
  params.delete(param);
  params.delete("addr");
  const qs = params.toString();
  window.history.replaceState(
    {},
    "",
    window.location.pathname + (qs ? `?${qs}` : "") + window.location.hash
  );
  if (addr) {
    const emailInput = $("portal-login-email");
    if (emailInput && !emailInput.value) emailInput.value = addr;
  }
  const entry = statusMap[outcome];
  if (entry) setStatus($("portal-login-status"), entry[0](addr), entry[1]);
}

function init() {
  if (isSignedIn()) {
    window.location.replace(ACCOUNT_HREF);
    return;
  }
  showConfirmStatus("signup", SIGNUP_STATUS);
  showConfirmStatus("email", EMAIL_STATUS);
  const emailInput = $("portal-login-email");
  const saved = getEmail();
  if (emailInput && saved && !emailInput.value) {
    emailInput.value = saved;
  }
  const emailForm = $("portal-login-email-form");
  const codeForm = $("portal-login-code-form");
  const resendBtn = $("portal-login-resend");
  if (emailForm) emailForm.addEventListener("submit", onEmailSubmit);
  if (codeForm) codeForm.addEventListener("submit", onCodeSubmit);
  if (resendBtn) resendBtn.addEventListener("click", () => void onResend());
  const signupLink = $("portal-login-signup-link");
  if (signupLink) signupLink.href = SIGNUP_HREF;
}

init();
