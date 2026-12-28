// Page views are counted by Cloudflare Web Analytics, without cookies and without
// query strings. It has no custom events: trackEvent (from PostHog, retired) and
// trackPublishingEvent (for Replit's tracker) do nothing on Cloudflare.

// These tokens are public: they stand in every page. Other hosts are not counted.
const SITE_TOKENS: Record<string, string | undefined> = {
  "bekiut.com": "733966e586a14b128f87d6eaac277ca1",
  "bekiut-trial.ezrabrand.workers.dev": "8923c8dbe55c4940b2d3fa33d447f217",
};

let started = false;

/** Loads the page counter, unless the reader opted out in this browser. */
export const startAnalytics = () => {
  const token = SITE_TOKENS[window.location?.hostname];
  if (started || !token) return;
  try {
    if (isOptedOut()) return;
  } catch {
    // Without storage, an opt-out cannot be read. Do not count this reader.
    return;
  }
  started = true;
  const script = document.createElement("script");
  script.type = "module";
  script.src = "https://static.cloudflareinsights.com/beacon.min.js";
  script.setAttribute("data-cf-beacon", JSON.stringify({ token }));
  document.body.appendChild(script);
};

export const trackEvent = (
  _action: string,
  _category?: string,
  _label?: string,
  _value?: number,
) => {};

export const optOutTracking = () => {
  localStorage.setItem('analytics_opt_out', 'true');
  localStorage.setItem('umami.disabled', '1');
  // A counter that has started stops only with a new page.
  if (started) window.location.reload();
};

export const optInTracking = () => {
  localStorage.removeItem('analytics_opt_out');
  localStorage.removeItem('umami.disabled');
  startAnalytics();
};

export const isOptedOut = (): boolean => {
  return localStorage.getItem('analytics_opt_out') === 'true'
    || localStorage.getItem('umami.disabled') === '1';
};
