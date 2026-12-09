const MARK_TAG = /(<\/?mark>)/;

interface Piece {
  text: string;
  marked: boolean;
}

/**
 * Trims a fully highlighted search passage (Elasticsearch `<mark>` tags) to a
 * snippet around the first match. Consecutive marked words separated only by
 * spaces or punctuation count as one match, so a phrase such as "ben Zoma" is
 * never cut between its words.
 */
export function trimHighlight(highlight: string, before = 100, after = 150): string {
  const pieces: Piece[] = [];
  let marked = false;
  for (const part of highlight.split(MARK_TAG)) {
    if (part === "<mark>") marked = true;
    else if (part === "</mark>") marked = false;
    else if (part) pieces.push({ text: part, marked });
  }

  const plain = pieces.map(p => p.text).join("");
  const ranges: Array<[number, number]> = [];
  let offset = 0;
  for (const piece of pieces) {
    if (piece.marked) ranges.push([offset, offset + piece.text.length]);
    offset += piece.text.length;
  }
  if (ranges.length === 0) return highlight;

  const matchStart = ranges[0][0];
  let matchEnd = ranges[0][1];
  for (const [start, end] of ranges.slice(1)) {
    if (/^[\s\p{P}]{0,3}$/u.test(plain.slice(matchEnd, start))) matchEnd = end;
    else break;
  }

  let start = Math.max(0, matchStart - before);
  let end = Math.min(plain.length, matchEnd + after);
  if (start > 0) {
    const space = plain.indexOf(" ", start);
    if (space !== -1 && space < matchStart) start = space + 1;
  }
  if (end < plain.length) {
    const space = plain.lastIndexOf(" ", end);
    if (space >= matchEnd) end = space;
  }

  let out = "";
  offset = 0;
  for (const piece of pieces) {
    const pieceStart = offset;
    const pieceEnd = offset + piece.text.length;
    offset = pieceEnd;
    const from = Math.max(start, pieceStart);
    const to = Math.min(end, pieceEnd);
    if (from >= to) continue;
    const text = piece.text.slice(from - pieceStart, to - pieceStart);
    out += piece.marked ? `<mark>${text}</mark>` : text;
  }

  return `${start > 0 ? "… " : ""}${out.trim()}${end < plain.length ? " …" : ""}`;
}
