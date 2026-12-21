import { deserialize, type Document } from 'bson';
import { createReadStream } from 'node:fs';

// A mongodump collection is a stream of length-prefixed BSON documents.
export async function* documents(path: string, terms: string[]) {
  let buffer: Buffer = Buffer.alloc(0);
  for await (const part of createReadStream(path, { highWaterMark: 1024 * 1024 })) {
    buffer = Buffer.concat([buffer, part]);
    while (buffer.length >= 4) {
      const size = buffer.readUInt32LE();
      if (size < 5 || size > 16 * 1024 * 1024) throw new Error('Bad BSON size');
      if (buffer.length < size) break;
      const doc = buffer.subarray(0, size);
      buffer = buffer.subarray(size);
      if (terms.some((t) => doc.includes(t))) yield deserialize(doc);
    }
  }
  if (buffer.length) throw new Error('Truncated collection');
}

const ben = 'Ben Yehuda Dictionary';
type Citation = { charRange: [number, number]; text: string; ref: string };
export async function citations(path: string) {
  const index = new Map<string, Citation[]>();
  for await (const row of documents(path, [ben])) {
    if (row.language !== 'he' || row.versionTitle !== ben || !row.ref.startsWith(`${ben}, `)) continue;
    index.set(
      row.ref,
      row.spans.filter((s: Document) => s.type === 'citation' && s.ref),
    );
  }
  return index;
}

// Sefaria annotates Unicode code points in the reader HTML, including the
// injected first-paragraph heading which isn't in the original words record.
export function linkParagraph(p: string, heading: string, spans: Citation[]) {
  const chars = Array.from(p);
  const offset = Array.from(heading).length;
  const bmpOnly = chars.length === p.length;
  let limit = chars.length,
    linked = 0;
  for (const {
    charRange: [a, b],
    text,
    ref,
  } of spans.sort((x, y) => y.charRange[0] - x.charRange[0])) {
    const start = a - offset,
      end = b - offset;
    if (
      start < 0 ||
      end > limit ||
      end <= start ||
      !text ||
      /[<>]/.test(text) ||
      chars.slice(start, end).join('') !== text
    )
      continue;
    // Never nest an anchor, alter a tag, or infer a reference from the label.
    const prefix = bmpOnly ? p.slice(0, start) : chars.slice(0, start).join('');
    if (
      prefix.lastIndexOf('<') > prefix.lastIndexOf('>') ||
      prefix.lastIndexOf('<a ') > prefix.lastIndexOf('</a>')
    )
      continue;
    const path = ref
      .replace(/ (\d+[ab]?(?::\d+)*(?:-[\d:ab]+)?)$/, '.$1')
      .replaceAll(':', '.')
      .replaceAll(' ', '_');
    if (!/^[\p{L}\p{M}\d]/u.test(path)) continue;
    chars.splice(
      start,
      end - start,
      `<a class="refLink" href="/${encodeURIComponent(path).replaceAll('%2C', ',')}">${text}</a>`,
    );
    limit = start;
    linked++;
  }
  return { html: chars.join(''), linked };
}
