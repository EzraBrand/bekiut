// Where the crawler content of a page is. The chapters of one book are in one
// file, one line for each: the page's address, a tab, the content as JSON. So the
// free plan's limit of files is not reached. Used by build.mts and by the Worker.
export interface SeoFragment {
  structuredData: object | null;
  bodyContent: string;
  shareDescription: string | null;
}

const BOOK_RE = /^\/(?:bible|mishnah|yerushalmi|rambam)\/[^/]+/;

/** "book": the file has many pages. The address is as in URL.pathname. */
export function fragmentFile(pathname: string): { file: string; book: boolean } {
  const book = pathname.match(BOOK_RE)?.[0];
  const name = pathname === "/" ? "/home" : book ?? pathname;
  return { file: `/seo-fragments${name.replaceAll("%", "_")}.${book ? "txt" : "json"}`, book: book !== undefined };
}

export const bookLine = (pathname: string, fragment: SeoFragment) => `${pathname}\t${JSON.stringify(fragment)}\n`;

/** Reads only the line of this page, to save CPU time. */
export function findInBook(content: string, pathname: string): SeoFragment | null {
  const label = `${pathname}\t`;
  const start = content.startsWith(label) ? 0 : content.indexOf(`\n${label}`) + 1;
  if (start === 0 && !content.startsWith(label)) return null;
  return JSON.parse(content.slice(start + label.length, content.indexOf("\n", start)));
}
