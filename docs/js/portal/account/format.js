/** Value formatters — port of client/core/format.py + account fill helpers. */

/**
 * @param {number} nbytes
 * @returns {string}
 */
export function humanSize(nbytes) {
  let size = Number(nbytes) || 0;
  for (const unit of ["B", "kB", "MB", "GB", "TB"]) {
    if (size < 1000 || unit === "TB") {
      if (unit === "B") {
        return `${Math.trunc(size)}B`;
      }
      return `${String(size.toFixed(1)).replace(/\.0$/, "")}${unit}`;
    }
    size /= 1000;
  }
  return `${String(size.toFixed(1)).replace(/\.0$/, "")}TB`;
}

/**
 * @param {number} micros
 * @param {number} [dp]
 * @returns {string}
 */
export function eur(micros, dp = 2) {
  return amount(micros, dp, "€");
}

/** Credits, and every amount in them, the sign alone: `₡0.10`, `₡5`; the
 * CLI's format.credits. `noun` names the kind of credits bought,
 * `₡10 usage credits`. Money, `eur`, is only what is paid: a plan's price,
 * what credits cost, an invoice.
 * @param {number} micros
 * @param {number} [dp]
 * @param {string} [noun]
 * @returns {string}
 */
export function credits(micros, dp = 2, noun) {
  const value = amount(micros, dp, CREDITS);
  return noun === undefined ? value : `${value} ${noun}`;
}

/** A signed credit change: `-₡8.73`, `+₡20`, or `₡0`.
 * @param {number} micros
 * @param {number} [dp]
 * @returns {string}
 */
export function creditsSigned(micros, dp = 2) {
  const n = Number(micros) || 0;
  if (n < 0) return `-${credits(-n, dp)}`;
  if (n > 0) return `+${credits(n, dp)}`;
  return credits(0, dp);
}

/** The sign of credits, U+20A1, the CLI's glyphs.ICON_CREDITS. An amount
 * always carries the word after it; a table header, which names a column of
 * amounts, takes the sign alone: `₡/hour`. */
export const CREDITS = "₡";

/** `symbol` and the amount: whole units as `5`, otherwise up to `dp`
 * decimals, trailing zeros trimmed but never below 2.
 * @param {number} micros
 * @param {number} dp
 * @param {string} symbol
 * @returns {string}
 */
function amount(micros, dp, symbol) {
  const n = Number(micros) || 0;
  const sign = n < 0 ? "-" : "";
  const v = Math.abs(n);
  if (v % 1_000_000 === 0) {
    return `${sign}${symbol}${v / 1_000_000}`;
  }
  // An amount too small for `dp` gets the digits it needs, as the CLI's does:
  // a return of 208 micros read `+₡0.00`, a row that seemed to move nothing.
  while (v < 10 ** (6 - dp) && dp < 6) dp += 1;
  let s = (v / 1_000_000).toFixed(dp).replace(/0+$/, "");
  const [intpart, frac = ""] = s.split(".");
  const f = frac.length < 2 ? frac.padEnd(2, "0") : frac;
  return `${sign}${symbol}${intpart}.${f}`;
}

/**
 * @param {string} ts
 * @returns {Date|null}
 */
function parseDt(ts) {
  if (!ts) return null;
  // The API sends NAIVE UTC datetimes (no offset), matching the DB. JS parses a bare
  // "YYYY-MM-DDTHH:MM:SS" as LOCAL time, which skews every relative age by the viewer's
  // UTC offset (e.g. all "just now" on a machine behind UTC). Treat a naive value as
  // UTC — the same convention the CLI/TUI parse_dt uses.
  let value = String(ts).replace(" ", "T");
  if (!/(?:Z|[+-]\d\d:?\d\d)$/i.test(value)) {
    value += "Z";
  }
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * @param {string} ts
 * @returns {string}
 */
export function ago(ts) {
  const dt = parseDt(ts);
  if (!dt) return String(ts || "");
  const secs = (Date.now() - dt.getTime()) / 1000;
  for (const [unit, size] of [
    ["d", 86400],
    ["h", 3600],
    ["m", 60],
  ]) {
    if (secs >= size) {
      return `${Math.trunc(secs / size)}${unit} ago`;
    }
  }
  return "just now";
}

/**
 * @param {Date} d
 * @returns {string}
 */
function dateOnly(d) {
  return d.toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/** Today's date for the sidebar mark (locale long form). */
export function todayDate() {
  return dateOnly(new Date());
}

/**
 * Title-case words (e.g. starter → Starter, active → Active).
 * @param {string} value
 * @returns {string}
 */
export function titleCase(value) {
  const s = String(value || "").trim();
  if (!s) return "";
  return s.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/**
 * Whether the plan period starting at `start` is granted plan credits: a
 * Free period starting at or after `freeUntil`, the end of the Free credits,
 * is not. Mirrors client/core/account.py renews.
 * @param {string} start
 * @param {string} freeUntil
 * @returns {boolean}
 */
export function renews(start, freeUntil) {
  if (!freeUntil) return true;
  const begins = parseDt(start);
  const ends = parseDt(freeUntil);
  return !begins || !ends || begins < ends;
}

/**
 * @param {string} ts
 * @returns {string}
 */
export function since(ts) {
  const dt = parseDt(ts);
  if (!dt) return String(ts || "");
  return `${dateOnly(dt)} (${ago(ts)})`;
}

/**
 * Compact duration up to two units — mirrors client/core/format.py `duration`.
 * @param {number} secs
 * @returns {string}
 */
export function duration(secs) {
  // The CLI's `format.duration`: up to two units, tight, `1h40m`, `19m2s`, so
  // the portal and the terminal print one time one way.
  let s = Math.max(0, Math.trunc(secs));
  const parts = [];
  for (const [unit, size] of [["d", 86400], ["h", 3600], ["m", 60], ["s", 1]]) {
    if (s >= size && parts.length < 2) {
      parts.push(`${Math.trunc(s / size)}${unit}`);
      s %= size;
    }
  }
  return parts.length ? parts.join("") : "0s";
}

/**
 * Seconds between two instants — `endTs` defaults to now. Null if either is
 * unparseable; never negative (clock skew clamps to 0). Single source for both
 * duration display (`elapsed`) and accrued cost (`cost_so_far`), so the two can
 * never disagree on how a span is parsed. Mirrors client/core/format.py
 * `seconds_between`.
 * @param {string} startTs
 * @param {string} [endTs]
 * @returns {number|null}
 */
export function secondsBetween(startTs, endTs) {
  const start = parseDt(startTs);
  if (!start) return null;
  const end = endTs ? parseDt(endTs) : new Date();
  if (!end) return null;
  return Math.max(0, (end.getTime() - start.getTime()) / 1000);
}

/**
 * Compact span between two ISO instants — mirrors client/core/format.py `elapsed`.
 * @param {string} startTs
 * @param {string} [endTs]
 * @returns {string}
 */
export function elapsed(startTs, endTs) {
  const secs = secondsBetween(startTs, endTs);
  return secs == null ? "" : duration(secs);
}

/**
 * @param {string} ts
 * @returns {string}
 */
export function until(ts) {
  const dt = parseDt(ts);
  if (!dt) return String(ts || "—");
  const secs = (dt.getTime() - Date.now()) / 1000;
  const remaining = secs <= 0 ? "now" : duration(secs);
  return `${dateOnly(dt)} (${remaining})`;
}

/**
 * @param {string} ts
 * @returns {string}
 */
export function compactDatetime(ts) {
  const dt = parseDt(ts);
  if (!dt) return String(ts || "");
  const now = new Date();
  const opts = {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  };
  if (dt.getFullYear() !== now.getFullYear()) {
    opts.year = "numeric";
  }
  return dt.toLocaleString(undefined, opts);
}

/**
 * Compact expiry with remaining days — e.g. `Sep 2, 1:04 PM (30 days)`.
 * Day count matches CLI api-keys list (ceil, min 1; `expired` when past).
 * @param {string} ts
 * @returns {string}
 */
export function expiresWithDays(ts) {
  const dt = parseDt(ts);
  if (!dt) return String(ts || "");
  const when = compactDatetime(ts);
  const secs = (dt.getTime() - Date.now()) / 1000;
  if (secs <= 0) return `${when} (expired)`;
  const days = Math.max(1, Math.ceil(secs / 86400));
  return days === 1 ? `${when} (1 day)` : `${when} (${days} days)`;
}

/**
 * @param {number} used
 * @param {number} total
 * @returns {number}
 */
export function fillPct(used, total) {
  if (!(total > 0)) return 0;
  return Math.round(Math.min(Math.max(used / total, 0), 1) * 100);
}

/**
 * @param {HTMLElement} el
 * @param {number|null|undefined} pct
 */
export function renderFillBar(el, pct) {
  if (pct == null) {
    el.replaceChildren();
    return;
  }
  const wrap = document.createElement("div");
  wrap.className = "portal-fill";
  wrap.setAttribute("role", "progressbar");
  wrap.setAttribute("aria-valuenow", String(pct));
  wrap.setAttribute("aria-valuemin", "0");
  wrap.setAttribute("aria-valuemax", "100");
  const bar = document.createElement("div");
  bar.className = "portal-fill-bar";
  bar.style.width = `${Math.min(Math.max(pct, 0), 100)}%`;
  const label = document.createElement("span");
  label.className = "portal-fill-label";
  label.textContent = `${pct}% used`;
  wrap.append(bar);
  el.replaceChildren(wrap, label);
}
