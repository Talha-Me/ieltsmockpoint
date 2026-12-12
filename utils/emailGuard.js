const dns = require("dns").promises;

// Load 5,000+ known disposable domains from npm package
let pkgDomains = [];
try {
  pkgDomains = require("disposable-email-domains");
} catch (e) {
  console.warn("[emailGuard] disposable-email-domains package not found, using built-in list.");
}

let pkgWildcards = [];
try {
  pkgWildcards = require("disposable-email-domains/wildcard.json");
} catch (e) {}

// Extra high-frequency modern temp-mail domains (including rotating services)
const EXTRA_TEMP_DOMAINS = [
  "mail.tm", "mail.gw", "1secmail.com", "1secmail.org", "1secmail.net",
  "tempmail.com", "temp-mail.org", "temp-mail.io", "tempmailo.com",
  "tmpmail.org", "tmpmail.net", "yopmail.com", "yopmail.fr", "yopmail.net",
  "guerrillamail.com", "guerrillamail.net", "guerrillamail.org", "guerrillamail.biz",
  "sharklasers.com", "grr.la", "pokemail.net", "spam4.me", "mailinator.com",
  "mohmal.com", "getnada.com", "nada.email", "maildrop.cc", "emailondeck.com",
  "fakeinbox.com", "trashmail.com", "throwawaymail.com", "minuteinbox.com",
  "dispostable.com", "inboxkitten.com", "dropmail.me", "emailfake.com",
  "generator.email", "crazymailing.com", "burnermail.io", "internxt.com",
  "moakt.com", "moakt.cc", "moakt.ws", "tmail.ws", "tmailor.com",
  "fakermail.com", "mailnesia.com", "mytemp.email", "tempinbox.com",
  "harakirimail.com", "mailcatch.com", "inboxbear.com", "tempail.com",
  "luxusmail.org", "linshiyouxiang.net", "20minutemail.com", "20minutemail.it",
  "33mail.com", "anonbox.net", "discard.email", "getairmail.com",
  "incognitomail.org", "mailnull.com", "mytrashmail.com", "otherinbox.com",
  "quickinbox.com", "rhyta.com", "teleworm.com", "teleworm.us", "dayrep.com",
  "einrot.com", "fleckens.hu", "gustr.com", "jourrapide.com", "superrito.com",
  "cuvox.de", "armyspy.com", "ethereal.email", "mailtrap.io", "sparkance.com"
];

const DISPOSABLE_SET = new Set(
  [...pkgDomains, ...pkgWildcards, ...EXTRA_TEMP_DOMAINS].map((d) => String(d).toLowerCase().trim())
);

// Trusted mainstream & university providers (fast-path, 0ms DNS overhead)
const TRUSTED_DOMAINS = new Set([
  "gmail.com", "googlemail.com",
  "outlook.com", "hotmail.com", "live.com", "msn.com", "hotmail.co.uk", "outlook.co.uk",
  "yahoo.com", "yahoo.co.uk", "yahoo.co.in", "yahoo.com.br", "yahoo.fr", "yahoo.de", "ymail.com", "rocketmail.com",
  "icloud.com", "me.com", "mac.com",
  "proton.me", "protonmail.com", "pm.me",
  "zoho.com", "zohomail.com", "aol.com",
  "yandex.com", "yandex.ru", "ya.ru",
  "mail.ru", "bk.ru", "inbox.ru", "list.ru",
  "gmx.com", "gmx.de", "gmx.net", "web.de", "t-online.de",
  "fastmail.com", "qq.com", "163.com", "126.com",
  "naver.com", "daum.net", "hanmail.net",
  "orange.fr", "free.fr", "sfr.fr", "libero.it", "ukr.net", "wp.pl", "seznam.cz"
]);

// Keyword patterns in domain name or MX server hostname that indicate temp-mail infrastructure
const TEMP_PATTERNS = [
  "tempmail", "temp-mail", "10min", "20min", "throwaway", "disposable",
  "guerrilla", "mailinator", "trashmail", "yopmail", "burnermail", "fakemail",
  "fakeinbox", "spambox", "sharklaser", "maildrop", "getnada", "mohmal",
  "1secmail", "dropmail", "tmpmail", "emailondeck", "mailnesia", "tempinbox",
  "harakirimail", "wegwerf", "minuteinbox", "mailfake", "tmailor", "tempail",
  "inboxkitten", "dispostable", "crazymailing", "mailcatch", "ethereal.email",
  "mailtrap", "mailhog", "mail.tm", "mail.gw", "moakt", "tmail.ws",
  "generator.email", "emailfake", "spam4.me", "anonaddy", "simplelogin",
  "mytemp.email", "fakermail"
];

const MX_CACHE = new Map();
const MX_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const LIVE_DISPOSABLE_CACHE = new Map();
const LIVE_DISPOSABLE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

async function checkLiveDisposableApis(email, domain) {
  const cached = LIVE_DISPOSABLE_CACHE.get(domain);
  if (cached && Date.now() - cached.time < LIVE_DISPOSABLE_TTL_MS) {
    return cached.isDisposable;
  }

  let isDisposable = false;
  try {
    const fetchWithTimeout = (url) => {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 2500);
      return fetch(url, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
        .finally(() => clearTimeout(t));
    };

    const [debounceRes, kickboxRes] = await Promise.all([
      fetchWithTimeout(`https://disposable.debounce.io/?email=${encodeURIComponent(email)}`),
      fetchWithTimeout(`https://open.kickbox.com/v1/disposable/${encodeURIComponent(domain)}`)
    ]);

    if (
      (debounceRes && (debounceRes.disposable === true || debounceRes.disposable === "true")) ||
      (kickboxRes && (kickboxRes.disposable === true || kickboxRes.disposable === "true"))
    ) {
      isDisposable = true;
    }
  } catch (_) {}

  LIVE_DISPOSABLE_CACHE.set(domain, { isDisposable, time: Date.now() });
  return isDisposable;
}

function isAcademicOrGovTld(domain) {
  return /\.(edu|gov|ac\.[a-z]{2}|edu\.[a-z]{2}|gov\.[a-z]{2})$/i.test(domain);
}

function matchesDisposableDomain(domain) {
  const parts = domain.split(".");
  for (let i = 0; i < parts.length - 1; i++) {
    const candidate = parts.slice(i).join(".");
    if (DISPOSABLE_SET.has(candidate)) return true;
  }
  return false;
}

function matchesTempPattern(str) {
  const lower = String(str || "").toLowerCase();
  return TEMP_PATTERNS.some((p) => lower.includes(p));
}

async function checkMxRecords(domain) {
  const cached = MX_CACHE.get(domain);
  if (cached && Date.now() - cached.time < MX_CACHE_TTL_MS) {
    return cached.result;
  }

  let result = { valid: true, suspiciousMx: false };
  try {
    const mxPromise = dns.resolveMx(domain);
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("MX_TIMEOUT")), 3000)
    );
    const records = await Promise.race([mxPromise, timeoutPromise]);
    if (!Array.isArray(records) || records.length === 0) {
      result = { valid: false, suspiciousMx: false, reason: "NO_MX" };
    } else {
      const badMx = records.some((r) => {
        const exch = String(r.exchange || "").toLowerCase().replace(/\.$/, "");
        return matchesDisposableDomain(exch) || matchesTempPattern(exch);
      });
      if (badMx) {
        result = { valid: false, suspiciousMx: true, reason: "TEMP_MX" };
      }
    }
  } catch (err) {
    if (err && (err.code === "ENOTFOUND" || err.code === "ENODATA" || err.code === "ENODOMAIN")) {
      result = { valid: false, suspiciousMx: false, reason: "INVALID_DOMAIN" };
    }
    // On transient DNS timeout, fail open only if domain already passed blocklist + pattern checks
  }

  MX_CACHE.set(domain, { result, time: Date.now() });
  return result;
}

/**
 * Strict 4-layer validation to block temporary / disposable emails
 * and Gmail '+' alias spam before sending OTP or allowing login.
 */
async function validateAuthenticEmail(rawEmail) {
  const email = String(rawEmail || "").trim().toLowerCase();
  const atIdx = email.lastIndexOf("@");
  if (atIdx < 1 || atIdx === email.length - 1) {
    return { allowed: false, code: "INVALID_EMAIL", message: "Please enter a valid email address." };
  }

  const localPart = email.slice(0, atIdx);
  const domain = email.slice(atIdx + 1);

  // Layer 1: Block '+' alias abuse on Gmail/Googlemail (prevents user+1, user+2 spam accounts)
  if ((domain === "gmail.com" || domain === "googlemail.com") && localPart.includes("+")) {
    return {
      allowed: false,
      code: "ALIAS_BLOCKED",
      message: "Email '+' aliases are not allowed. Please use your primary email address."
    };
  }

  // Fast-path for trusted mainstream & university domains
  if (TRUSTED_DOMAINS.has(domain) || isAcademicOrGovTld(domain)) {
    return { allowed: true };
  }

  // Layer 2: Instant 5,000+ disposable domain & subdomain blocklist check
  if (matchesDisposableDomain(domain)) {
    return {
      allowed: false,
      code: "TEMP_MAIL_BLOCKED",
      message: "Temporary or disposable email addresses are strictly not allowed. Please use a permanent email (e.g., Gmail, Outlook, Yahoo, iCloud)."
    };
  }

  // Layer 3: Keyword pattern check on domain name (catches brand-new rotating temp-mail domains)
  if (matchesTempPattern(domain)) {
    return {
      allowed: false,
      code: "TEMP_MAIL_BLOCKED",
      message: "Temporary or disposable email addresses are strictly not allowed. Please use a permanent email (e.g., Gmail, Outlook, Yahoo, iCloud)."
    };
  }

  // Layer 4: Live DNS MX record verification & MX mail-server fingerprint check
  const mx = await checkMxRecords(domain);
  if (!mx.valid) {
    if (mx.suspiciousMx) {
      return {
        allowed: false,
        code: "TEMP_MAIL_MX_BLOCKED",
        message: "This email provider is flagged as a temporary/disposable mail service and cannot be used. Please register with Gmail, Outlook, Yahoo, or iCloud."
      };
    }
    return {
      allowed: false,
      code: "INVALID_EMAIL_DOMAIN",
      message: "This email domain cannot receive emails or does not exist. Please use a valid permanent email address."
    };
  }

  // Layer 5: Real-time Disposable Domain Threat-Intel API (catches brand-new rotating domains like sparkance.com)
  const isLiveDisposable = await checkLiveDisposableApis(email, domain);
  if (isLiveDisposable) {
    DISPOSABLE_SET.add(domain);
    return {
      allowed: false,
      code: "TEMP_MAIL_BLOCKED",
      message: "Temporary or disposable email addresses are strictly not allowed. Please use a permanent email (e.g., Gmail, Outlook, Yahoo, iCloud)."
    };
  }

  return { allowed: true };
}

module.exports = {
  validateAuthenticEmail,
  DISPOSABLE_SET
};
