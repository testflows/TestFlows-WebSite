// Cloudflare Turnstile on the signup page: the API sends a signup email only
// for a request carrying a token a browser got here. Managed, shown only when
// Cloudflare needs a click: most people see nothing.
// See https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/

// The script is inserted by this module, so it loads async, and Cloudflare's
// turnstile.ready() throws for an async script. Its onload= callback is the
// way to be told it is ready.
const ONLOAD = "tfTurnstileLoaded";
const SCRIPT_URL = `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=${ONLOAD}`;
// The action the API checks the token was made for.
const ACTION = "signup";
// How long the script may take to load, and a check that asks nothing of the
// person may take: past either, the page says so instead of waiting.
const LOAD_MS = 20000;
const CHECK_MS = 30000;

let loading = null;
// The widget the last check rendered: removed before the next renders, as
// Cloudflare asks, so a retry never leaves two widgets on the page.
let rendered = null;

/** Load Cloudflare's script once; resolve with its `turnstile` object. A
 *  failed load is forgotten, so the next submit tries again. */
function load() {
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      // A failed load removes its script and forgets it, so a late answer
      // from it neither settles the next load nor leaves two scripts.
      let settled = false;
      const settle = (fn, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        fn(value);
      };
      const fail = (message) => {
        loading = null;
        script.remove();
        settle(reject, new Error(message));
      };
      const timer = setTimeout(
        () => fail("The signup check did not load. Check your connection and try again."),
        LOAD_MS,
      );
      window[ONLOAD] = () => settle(resolve, window.turnstile);
      script.src = SCRIPT_URL;
      script.async = true;
      script.onerror = () =>
        fail("The signup check could not load. A blocker may stop challenges.cloudflare.com.");
      document.head.appendChild(script);
    });
  }
  return loading;
}

/**
 * A fresh token from the widget in CONTAINER, whose data-sitekey names it.
 * A token is good for one request and 300 seconds, so each signup asks anew.
 * `onInteractive` is called when Cloudflare shows its checkbox: the person
 * must click it, so no time limit applies from then on.
 * @param {HTMLElement} container @param {() => void} [onInteractive]
 * @returns {Promise<string>}
 */
export async function token(container, onInteractive) {
  const turnstile = await load();
  return new Promise((resolve, reject) => {
    let timer = 0;
    const done = (fn, value) => {
      clearTimeout(timer);
      fn(value);
    };
    timer = setTimeout(
      () => done(reject, new Error("The signup check took too long. Try again.")),
      CHECK_MS,
    );
    if (rendered !== null) {
      turnstile.remove(rendered);
      rendered = null;
    }
    container.replaceChildren();
    rendered = turnstile.render(container, {
      sitekey: container.dataset.sitekey,
      action: ACTION,
      appearance: "interaction-only",
      // The checkbox fills the dialog's width: a fixed 300px overflows a phone.
      size: "flexible",
      callback: (value) => done(resolve, value),
      "before-interactive-callback": () => {
        clearTimeout(timer);
        if (onInteractive) onInteractive();
      },
      "error-callback": () => done(reject, new Error("The signup check failed. Try again.")),
      "expired-callback": () => done(reject, new Error("The signup check expired. Try again.")),
      "timeout-callback": () => done(reject, new Error("The signup check timed out. Try again.")),
      "unsupported-callback": () =>
        done(reject, new Error("This browser cannot run the signup check. Try another browser.")),
    });
  });
}
