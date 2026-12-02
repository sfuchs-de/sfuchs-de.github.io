(function () {
  'use strict';

  const site = 'https://sfuchs-de.github.io';
  if (location.origin !== site || !['/', '/index.html'].includes(location.pathname)) return;

  const measurementId = 'G-QLPTBW9SV6';
  const preferenceKey = 'sf-homepage-analytics-v1';
  const cookiePrefix = 'sfhome';
  const lifetime = 180 * 24 * 60 * 60;
  const panel = document.getElementById('analytics-panel');
  const settings = document.getElementById('analytics-settings');
  const decline = document.getElementById('analytics-decline');
  const allow = document.getElementById('analytics-allow');
  let tagLoaded = false;
  let openedFromFooter = false;

  function preference() {
    try {
      const saved = JSON.parse(localStorage.getItem(preferenceKey));
      if (saved && saved.expires > Date.now() && ['allow', 'decline'].includes(saved.choice)) {
        return saved.choice;
      }
    } catch {
      // Storage may be unavailable; analytics still defaults to off.
    }
    return null;
  }

  function remember(choice) {
    try {
      localStorage.setItem(preferenceKey, JSON.stringify({ choice, expires: Date.now() + lifetime * 1000 }));
      return true;
    } catch {
      return false;
    }
  }

  function showPanel(visible) {
    panel.hidden = !visible;
    settings.setAttribute('aria-expanded', String(visible));
  }

  function referrerOrigin() {
    try {
      const url = new URL(document.referrer);
      return /^https?:$/.test(url.protocol) ? url.origin + '/' : '';
    } catch {
      return '';
    }
  }

  function startAnalytics() {
    if (tagLoaded) return;
    tagLoaded = true;
    window['ga-disable-' + measurementId] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    const denied = {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    };
    window.gtag('consent', 'default', denied);
    window.gtag('consent', 'update', Object.assign({}, denied, { analytics_storage: 'granted' }));
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_prefix: cookiePrefix,
      cookie_domain: 'none',
      cookie_expires: lifetime,
      cookie_update: false,
      page_location: site + '/',
      page_referrer: referrerOrigin()
    });
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.appendChild(script);
  }

  function clearAnalyticsCookies() {
    for (const entry of document.cookie.split(';')) {
      const name = entry.trim().split('=')[0];
      // Delete only this homepage's prefixed GA cookies, never unprefixed cookies.
      if (/^_?sfhome_ga(?:_[A-Za-z0-9]+)?$/.test(name)) {
        document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
      }
    }
  }

  settings.hidden = false;
  settings.addEventListener('click', function () {
    openedFromFooter = panel.hidden;
    showPanel(openedFromFooter);
    if (openedFromFooter) decline.focus({ preventScroll: true });
  });
  allow.addEventListener('click', function () {
    remember('allow');
    showPanel(false);
    if (openedFromFooter) settings.focus();
    startAnalytics();
  });
  decline.addEventListener('click', function () {
    const saved = remember('decline');
    showPanel(false);
    if (openedFromFooter) settings.focus();
    window['ga-disable-' + measurementId] = true;
    clearAnalyticsCookies();
    if (tagLoaded && saved) location.reload();
  });

  const choice = preference();
  if (choice === 'allow') startAnalytics();
  else {
    clearAnalyticsCookies();
    if (choice === null) showPanel(true);
  }
}());
