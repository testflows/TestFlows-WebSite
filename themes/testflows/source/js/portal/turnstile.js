// Cloudflare Turnstile on the signup page: the API sends a signup email only
// for a request carrying a token a browser got here. Managed, shown only when
// Cloudflare needs a click: most people see nothing.
// See https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/

const SCRIPT_URL =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
// The action the API checks the token was made for.
const ACTION = "signup";

let loading = null;

/** Load Cloudflare's script once; resolve with its `turnstile` object. */
function load() {
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SCRIPT_URL;
      script.async = true;
      script.onload = () => window.turnstile.ready(() => resolve(window.turnstile));
      script.onerror = () => reject(new Error("Could not load the signup check."));
      document.head.appendChild(script);
    });
  }
  return loading;
}

/**
 * A fresh token from the widget in CONTAINER, whose data-sitekey names it.
 * A token is good for one request and 300 seconds, so each signup asks anew.
 * @param {HTMLElement} container @returns {Promise<string>}
 */
export async function token(container) {
  const turnstile = await load();
  return new Promise((resolve, reject) => {
    container.replaceChildren();
    turnstile.render(container, {
      sitekey: container.dataset.sitekey,
      action: ACTION,
      appearance: "interaction-only",
      callback: (value) => resolve(value),
      "error-callback": () => reject(new Error("The signup check failed. Try again.")),
      "expired-callback": () => reject(new Error("The signup check expired. Try again.")),
    });
  });
}
