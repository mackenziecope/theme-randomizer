/*
 * Style Rift analytics
 *
 * Set GA_MEASUREMENT_ID to the Measurement ID from the GA4 web data stream
 * (format: G-XXXXXXXXXX). Leave it blank to keep analytics disabled.
 *
 * Events are sent only from the production domain and never from PR previews
 * or local development. The helper sends app event metadata and selected theme
 * labels, not user IDs or form data. Keep personal information out of the theme feed.
 */
(function initializeStyleRiftAnalytics() {
  const GA_MEASUREMENT_ID = 'G-QYWNMG49KG';
  const isProductionHost = window.location.hostname.toLowerCase() === 'stylerift.com';
  const isPullRequestPreview = /^\/pr-preview\//.test(window.location.pathname);
  const hasValidMeasurementId = /^G-[A-Z0-9]{6,}$/i.test(GA_MEASUREMENT_ID);

  // Keep the app independent of analytics configuration and network failures.
  window.trackStyleRiftEvent = function() {};

  if (!isProductionHost || isPullRequestPreview || !hasValidMeasurementId) {
    return;
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = function() {
    window.dataLayer.push(arguments);
  };

  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  const analyticsScript = document.createElement('script');
  analyticsScript.async = true;
  analyticsScript.src = 'https://www.googletagmanager.com/gtag/js?id=' +
    encodeURIComponent(GA_MEASUREMENT_ID);
  document.head.appendChild(analyticsScript);

  window.trackStyleRiftEvent = function(eventName, parameters) {
    if (typeof eventName !== 'string' || !/^[a-z][a-z0-9_]{0,39}$/.test(eventName)) {
      return;
    }

    const safeParameters = {};
    Object.keys(parameters || {}).forEach(function(key) {
      const value = parameters[key];
      if (typeof value === 'string') {
        safeParameters[key] = value.slice(0, 100);
      } else if (typeof value === 'number' || typeof value === 'boolean') {
        safeParameters[key] = value;
      }
    });

    window.gtag('event', eventName, safeParameters);
  };
})();
