/**
 * The page a signup email's "This wasn't me" link opens: the person stops
 * signup emails to their address, or allows them again. A button posts it,
 * never the page load, so a mail scanner opening the link changes nothing.
 *
 * The link's token rides the URL fragment, `#m=...`, which no server is sent.
 */

import { signupNotMe, ApiError } from "./api.js?v=3558f089ef06";
import { setStatus, showSpinner } from "./ui.js?v=3558f089ef06";

function $(id) {
  return document.getElementById(id);
}

/** The link's token, from the fragment. */
function magicOf() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  return params.get("m") || "";
}

function showSuppressed(suppressed) {
  $("portal-not-me-stop").hidden = suppressed;
  $("portal-not-me-done").hidden = !suppressed;
}

async function onClick(magic, allow) {
  const status = $("portal-not-me-status");
  const buttons = [$("portal-not-me-submit"), $("portal-not-me-allow")];
  buttons.forEach((b) => b && (b.disabled = true));
  showSpinner(status, allow ? "Allowing signup emails" : "Stopping signup emails");
  try {
    const done = await signupNotMe(magic, allow);
    showSuppressed(done.suppressed);
    setStatus(
      status,
      done.suppressed
        ? `We will send no signup email to ${done.email}.`
        : `Signup emails to ${done.email} are allowed again.`,
      "ok",
    );
  } catch (err) {
    const msg =
      err instanceof ApiError
        ? err.message
        : "Could not reach the service. Try again shortly.";
    setStatus(status, msg, "err");
  }
  buttons.forEach((b) => b && (b.disabled = false));
}

function init() {
  const magic = magicOf();
  if (!magic) {
    $("portal-not-me-stop").hidden = true;
    setStatus(
      $("portal-not-me-status"),
      "This link is incomplete. Open it from the email again.",
      "err",
    );
    return;
  }
  $("portal-not-me-submit").addEventListener("click", () => onClick(magic, false));
  $("portal-not-me-allow").addEventListener("click", () => onClick(magic, true));
}

init();
