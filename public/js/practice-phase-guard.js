/**
 * Shared Phase 1/2/3 Guard & Dashboard Score Sync for Question-Type Practice Runners
 * (/listening-practice, /reading-practice, /writing-practice)
 */
(function () {
  if (window.__mpPracticePhaseGuardLoaded) return;
  window.__mpPracticePhaseGuardLoaded = true;

  function getUserState() {
    try {
      var u = JSON.parse(localStorage.getItem('user') || 'null');
      if (!u || (!u.email && !u.name)) {
        return { isLoggedIn: false, isPremium: false, email: '' };
      }
      var isPremium = !!(u.isPremium || u.role === 'admin' || u.plan === 'premium');
      return { isLoggedIn: true, isPremium: isPremium, email: u.email || '' };
    } catch (e) {
      return { isLoggedIn: false, isPremium: false, email: '' };
    }
  }

  function getPracticeSetNumber() {
    try {
      var p = new URLSearchParams(window.location.search);
      var raw = p.get('pracNumber') || p.get('set') || '1';
      var n = parseInt(String(raw).replace(/\D/g, ''), 10);
      return isNaN(n) || n < 1 ? 1 : n;
    } catch (e) {
      return 1;
    }
  }

  function getBackUrl() {
    var path = window.location.pathname || '';
    if (path.indexOf('listening') !== -1) return '/listening-exercises';
    if (path.indexOf('reading') !== -1) return '/reading-exercises';
    if (path.indexOf('writing') !== -1) return '/writing-exercises';
    return '/practice-hub';
  }

  function removeGateModal() {
    var existing = document.getElementById('mpPracticePhaseGateModal');
    if (existing) existing.remove();
  }

  function showGateModal(phase, setNum, freeQuota) {
    removeGateModal();
    var user = getUserState();
    var currUrl = encodeURIComponent(window.location.pathname + window.location.search);
    var isPhase3 = Number(phase) === 3;
    var backUrl = getBackUrl();

    var overlay = document.createElement('div');
    overlay.id = 'mpPracticePhaseGateModal';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:260000;background:rgba(11,43,82,.72);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);display:flex;align-items:center;justify-content:center;padding:18px;font-family:Inter,system-ui,sans-serif;';

    var badgeText = isPhase3 ? 'PREMIUM PLAN REQUIRED' : 'FREE CANDIDATE ACCOUNT';
    var titleText = isPhase3 ? 'Unlock Question-Type Practice Set ' + setNum : 'Sign In Free to Unlock Practice Set ' + setNum;
    var descText = isPhase3
      ? 'Free guests can try the first ' + freeQuota + ' practice set(s). Upgrade to IELTS Mockpoint VIP Pass to unlock all Question-Type exercises and save your scores to your Dashboard.'
      : 'Free guests can preview the first ' + freeQuota + ' practice set(s). Sign in with a free account to unlock every Question-Type set and track your accuracy on your Dashboard.';
    var primaryHref = isPhase3 ? '/pricing' : '/login?redirect=' + currUrl;
    var primaryText = isPhase3 ? 'Upgrade to VIP Pass &rarr;' : 'Sign In / Register Free &rarr;';
    var secondaryHtml = isPhase3 && !user.isLoggedIn
      ? '<a href="/login?redirect=' + currUrl + '" style="display:block;margin-top:4px;font-size:.86rem;color:#1565c9;font-weight:600;text-decoration:none;">Already VIP? <span style="text-decoration:underline;">Sign In</span></a>'
      : '';

    overlay.innerHTML =
      '<div style="width:100%;max-width:445px;background:#fff;border-radius:20px;padding:32px 26px 26px;text-align:center;box-shadow:0 24px 60px rgba(7,28,54,.32);border:1.5px solid #e2e8f0;">' +
        '<div style="width:58px;height:58px;border-radius:16px;margin:0 auto 14px;background:' + (isPhase3 ? '#fef3c7' : '#fdecee') + ';color:' + (isPhase3 ? '#b45309' : '#e0202d') + ';display:inline-flex;align-items:center;justify-content:center;">' +
          '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>' +
        '</div>' +
        '<div style="display:inline-block;font-size:.74rem;font-weight:800;letter-spacing:.04em;padding:3px 11px;border-radius:999px;background:' + (isPhase3 ? '#fef3c7' : '#fdecee') + ';color:' + (isPhase3 ? '#92400e' : '#e0202d') + ';margin-bottom:10px;">' + badgeText + '</div>' +
        '<h3 style="margin:0 0 8px;font-size:1.25rem;font-weight:800;color:#0b2b52;">' + titleText + '</h3>' +
        '<p style="margin:0 0 22px;font-size:.88rem;color:#64748b;line-height:1.58;">' + descText + '</p>' +
        '<div style="display:flex;flex-direction:column;gap:10px;">' +
          '<a href="' + primaryHref + '" style="padding:12px 18px;border-radius:10px;background:#e0202d;color:#fff;font-weight:700;font-size:.92rem;text-decoration:none;display:block;">' + primaryText + '</a>' +
          '<a href="' + backUrl + '" style="padding:10px 16px;border-radius:10px;background:#f1f5f9;border:1px solid #e2e8f0;color:#475569;font-weight:600;font-size:.86rem;text-decoration:none;display:block;">Back to Exercises</a>' +
          secondaryHtml +
        '</div>' +
      '</div>';

    document.body.appendChild(overlay);
    document.querySelectorAll('audio, video').forEach(function (el) {
      try { el.pause(); } catch (e) {}
    });
  }

  async function enforcePracticePhase() {
    try {
      var res = await fetch('/api/system-settings');
      var data = await res.json();
      if (!data || !data.success || !data.settings) return;

      var phase = Number(data.settings.currentPhase) || 1;
      if (phase === 1) {
        removeGateModal();
        return;
      }

      var user = getUserState();
      if (phase === 2 && user.isLoggedIn) {
        removeGateModal();
        return;
      }
      if (phase === 3 && user.isPremium) {
        removeGateModal();
        return;
      }

      var freeQuota = data.settings.freePracticeHubSets !== undefined
        ? Number(data.settings.freePracticeHubSets)
        : 2;
      var setNum = getPracticeSetNumber();
      if (setNum > freeQuota) {
        showGateModal(phase, setNum, freeQuota);
      } else {
        removeGateModal();
      }
    } catch (e) {
      console.warn('Practice phase guard notice:', e);
    }
  }

  /**
   * Shared score & history sync helper for Practice Bank runners.
   */
  window.mpSyncPracticeRecord = function (payload) {
    try {
      var user = getUserState();
      if (!user.isLoggedIn || !user.email) return Promise.resolve(null);
      var body = Object.assign({ email: user.email }, payload || {});
      return fetch('/api/student/record-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(body)
      }).then(function (r) { return r.json(); }).catch(function () { return null; });
    } catch (e) {
      return Promise.resolve(null);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enforcePracticePhase);
  } else {
    enforcePracticePhase();
  }
  window.addEventListener('mp:user-synced', enforcePracticePhase);
})();
