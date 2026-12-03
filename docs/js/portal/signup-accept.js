/**
 * The page a signup email's link opens. Its button creates the account: mail
 * scanners open every link in an email, so the link itself creates nothing.
 * The service answers what the link did, and the sign-in page shows it.
 *
 * The link's magic rides the URL fragment, `#m=...`, which no server is sent.
 */

import { signupAccept, ApiError } from "./api.js?v=3558f089ef06";
import { setStatus, showSpinner } from "./ui.js?v=3558f089ef06";

const LOGIN_HREF = "/machine/portal/login/";

function $(id) {
  return document.getElementById(id);
}

/** The link's magic, from the fragment. */
function magicOf() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  return params.get("m") || "";
}

/**
 * The address the magic names, to show on the page. The magic's first part
 * is its payload, base64url JSON, signed and not secret; "" when it cannot be
 * read, and the page then shows no address.
 */
function emailOf(magic) {
  try {
    const part = magic.split(".")[0].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(part));
    return typeof payload.email === "string" ? payload.email : "";
  } catch (err) {
    return "";
  }
}

/** The sign-in page, with what the link did and the account's address. */
function signInHref(outcome, email) {
  const params = new URLSearchParams({ signup: outcome });
  if (email) params.set("addr", email);
  return `${LOGIN_HREF}?${params.toString()}`;
}

async function onClick(magic) {
  const status = $("portal-accept-status");
  const button = $("portal-accept-submit");
  if (button) button.disabled = true;
  showSpinner(status, "Creating your account");
  try {
    const done = await signupAccept(magic);
    // The link is spent: a reload or a back must not post it again.
    history.replaceState(null, "", window.location.pathname);
    window.location.assign(signInHref(done.outcome, done.email));
  } catch (err) {
    const msg =
      err instanceof ApiError
        ? err.message
        : "Could not reach the service. Try again shortly.";
    setStatus(status, msg, "err");
    if (button) button.disabled = false;
  }
}

function init() {
  const magic = magicOf();
  if (!magic) {
    $("portal-accept-form").hidden = true;
    setStatus(
      $("portal-accept-status"),
      "This page needs the link from your signup email. Open the link again.",
      "err",
    );
    return;
  }
  const email = emailOf(magic);
  if (email) {
    const line = $("portal-accept-email");
    line.textContent = `Create the account for ${email}.`;
    line.hidden = false;
  }
  $("portal-accept-submit").addEventListener("click", () => onClick(magic));
}

init();
