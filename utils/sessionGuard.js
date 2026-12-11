const Account = require("../models/Account");
const SystemSettings = require("../models/SystemSettings");

const STATIC_EXT_RE = /\.(?:css|js|png|jpe?g|webp|avif|svg|ico|woff2?|ttf|mp3|ogg|wav|map)$/i;
const PROTECTED_PAGE_RE = /^\/(?:dashboard|student-dashboard|candidate-dashboard|profile)(?:\.html)?$/i;

let _singleSessionEnabledCache = true;
let _singleSessionCacheAt = 0;
const SETTINGS_TTL_MS = 15000;

function invalidateSessionSettingsCache() {
  _singleSessionCacheAt = 0;
}

async function isSingleSessionEnabled() {
  const now = Date.now();
  if (_singleSessionCacheAt && now - _singleSessionCacheAt < SETTINGS_TTL_MS) {
    return _singleSessionEnabledCache;
  }
  try {
    const settings = await SystemSettings.findOne({ key: "global_config" })
      .select("singleSessionEnabled")
      .lean();
    _singleSessionEnabledCache = settings ? settings.singleSessionEnabled !== false : true;
    _singleSessionCacheAt = now;
  } catch (err) {
    // Fail open to cached value if DB has a transient hiccup
  }
  return _singleSessionEnabledCache;
}

function parseDeviceLabel(req) {
  const ua = String((req && req.headers && req.headers["user-agent"]) || "");
  if (!ua) return "Unknown device";
  let browser = "Browser";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) browser = "Chrome";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = "Safari";

  let os = "Device";
  if (/iPhone/i.test(ua)) os = "iPhone";
  else if (/iPad/i.test(ua)) os = "iPad";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Mac OS X|Macintosh/i.test(ua)) os = "Mac";
  else if (/Linux/i.test(ua)) os = "Linux";

  return `${browser} on ${os}`;
}

async function enforceSingleActiveSession(req, res, next) {
  try {
    if (STATIC_EXT_RE.test(req.path || "")) return next();
    if (!req.session || !req.session.user) return next();
    if (req.session.user.role === "admin") return next();

    const enabled = await isSingleSessionEnabled();
    if (!enabled) return next();

    const uid = req.session.user.id || req.session.user._id;
    if (!uid) return next();

    const account = await Account.findById(uid).select("activeSessionToken").lean();
    if (!account) {
      req.session.user = null;
      req.session.sessionToken = null;
      return next();
    }

    // Only enforce when the account has an activeSessionToken recorded (graceful for pre-existing sessions)
    if (account.activeSessionToken && account.activeSessionToken !== req.session.sessionToken) {
      req.session.user = null;
      req.session.sessionToken = null;
      req.session.sessionReplacedAt = Date.now();
      req.sessionReplaced = true;
      res.setHeader("X-Session-Replaced", "1");

      await new Promise((resolve) => {
        if (typeof req.session.save === "function") {
          req.session.save(() => resolve());
        } else {
          resolve();
        }
      });

      if (req.method === "GET" && !req.xhr && PROTECTED_PAGE_RE.test(req.path || "")) {
        return res.redirect("/login?reason=session_replaced");
      }
    }
  } catch (err) {
    console.error("[SessionGuard] Error checking active session:", err.message);
  }
  return next();
}

module.exports = {
  enforceSingleActiveSession,
  invalidateSessionSettingsCache,
  parseDeviceLabel,
  isSingleSessionEnabled
};
