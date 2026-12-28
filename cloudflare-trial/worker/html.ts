// Same replacements as injectMeta in artifacts/chavrutai/src/server/index.ts.
// That file starts a server when it is imported, so it cannot be shared as it is.
import type { SEOResult } from "../../lib/shared-data/src/seo-data";

function escapeAttribute(value: string): string {
  return value
    .replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")
    .replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function injectMeta(template: string, seo: SEOResult): string {
  let html = template.replace(/<title>.*?<\/title>/, () => `<title>${escapeAttribute(seo.title)}</title>`);
  const tags: [attribute: string, value: string][] = [
    ['name="description"', seo.description],
    ['property="og:title"', seo.ogTitle],
    ['property="og:description"', seo.ogDescription],
    ['name="twitter:description"', seo.ogDescription],
    ['property="og:url"', seo.canonical],
    ['name="robots"', seo.robots],
  ];
  // Callback replacement keeps "$" characters in the text as they are.
  for (const [attribute, value] of tags) {
    html = html.replace(
      new RegExp(`<meta ${attribute} content=".*?"`),
      () => `<meta ${attribute} content="${escapeAttribute(value)}"`,
    );
  }
  return html.replace(
    /<link rel="canonical" href=".*?" \/>/,
    () => `<link rel="canonical" href="${escapeAttribute(seo.canonical)}" />`,
  );
}

export function injectBody(template: string, body: string): string {
  return template.replace('<div id="root"></div>', () => `${body}\n    <div id="root"></div>`);
}
