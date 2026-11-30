/**
 * =============================================================================
 * ENGLISH CARDINAL NUMBER PARSER
 * =============================================================================
 *
 * Algorithmically converts English number-word sequences in text to digits.
 * Replaces the former static lookup-table approach, which was incomplete and
 * broke compound numbers like "a hundred and twenty three" → "120 3".
 *
 * ## WHAT IT HANDLES
 * - Simple units/teens:   six→6, seventeen→17
 * - Tens:                 thirty→30, ninety→90
 * - Hyphenated compounds: twenty-three→23, one-hundred-and-five→105
 * - Hundreds:             three hundred→300, nine hundred and ninety-nine→999
 * - Full compounds:       a hundred and twenty three→123
 * - Thousands+:           four thousand three hundred and twenty→4,320
 * - Millions/billions:    six million five thousand→6,005,000
 * - "a"/"an" prefix:      a hundred→100, a thousand→1,000
 * - Biblical inversions:  five and twenty→25, two and twenty thousand→22,000
 * - Case-insensitive:     A Hundred And Twenty→120
 *
 * ## WHAT IT DOES NOT HANDLE (by design)
 * - Ordinal words (first, second, third, fourth…) — not in the cardinal map;
 *   handled selectively by time_ordinals / ordinals_basic in term-replacements
 * - Fractional words (half, quarter, -thirds…) — not in the cardinal map;
 *   handled by ordinals_fractional in term-replacements (which runs first)
 * - Mixed numbers are handled by parseMixedNumbers BEFORE term replacement.
 *
 * ## INTEGRATION
 * Called from replaceTerms() AFTER the combined term-replacement pattern so
 * that fractions and special idioms are consumed by the lookup table first.
 *
 * @see shared/text-processing.ts replaceTerms()
 * @see shared/data/term-replacements.json (ordinals_fractional, time_ordinals)
 * @see .agents/skills/number-parsing/SKILL.md
 */

// =============================================================================
// WORD → VALUE MAPS
// =============================================================================

const UNIT_MAP: Record<string, number> = {
  zero: 0,
  one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14,
  fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};

const MAGNITUDE_MAP: Record<string, number> = {
  hundred: 100,
  thousand: 1_000,
  million: 1_000_000,
  billion: 1_000_000_000,
};

// Words that "a" / "an" may legally precede as a synonym for "one"
const VALID_A_TARGETS = new Set(['hundred', 'thousand', 'million', 'billion']);

// =============================================================================
// SEQUENCE DETECTION REGEX
// =============================================================================

const ALL_CARDINAL_WORDS = [
  ...Object.keys(UNIT_MAP),
  ...Object.keys(MAGNITUDE_MAP),
]
  // Longest first so "nineteen" is tried before "nine", "thirteen" before "three", etc.
  .sort((a, b) => b.length - a.length);

const CARDINAL_ALT = ALL_CARDINAL_WORDS.join('|');

// Connector between number words: optional spaces + optional "and" + spaces,
// or a hyphen (for "twenty-three", "one-hundred-and-five").
const CONNECTOR = `(?:\\s+(?:and\\s+)?|-)`;

// Full pattern:
//   optional leading "a" / "an" (only meaningful before a magnitude word)
//   + first number word
//   + zero or more (connector + number word) pairs
// Keep articles outside other numbers: "a twenty-four-hour" must match only
// "twenty-four", otherwise the parser rejects the entire article-led phrase.
export const NUMBER_SEQUENCE_PATTERN = new RegExp(
  `\\b(?:(?:a|an)\\s+(?=(?:${[...VALID_A_TARGETS].join('|')})\\b))?(?:${CARDINAL_ALT})(?:${CONNECTOR}(?:${CARDINAL_ALT}))*\\b`,
  'gi'
);

// =============================================================================
// PARSER
// =============================================================================

/**
 * Try to parse a matched word sequence as a cardinal number.
 * Returns the integer value, or null if the input is not a valid number phrase.
 */
export function tryParseCardinal(raw: string): number | null {
  // Normalise: lower-case, replace hyphens with spaces
  const normalised = raw.toLowerCase().replace(/-/g, ' ').trim();

  // Split on whitespace, discard connector word "and"
  const tokens = normalised.split(/\s+/).filter(t => t !== 'and');
  if (tokens.length === 0) return null;

  // Handle optional leading "a" / "an"
  let leadingOne = false;
  let start = 0;
  if (tokens[0] === 'a' || tokens[0] === 'an') {
    // "a" is only valid before a magnitude word (hundred / thousand / million / billion)
    if (!tokens[1] || !VALID_A_TARGETS.has(tokens[1])) return null;
    leadingOne = true;
    start = 1;
  }

  // current: accumulator for the number below the current magnitude boundary
  // result:  accumulated total for magnitudes already pushed (thousand+)
  let current = leadingOne ? 1 : 0;
  let result = 0;

  for (let i = start; i < tokens.length; i++) {
    const token = tokens[i];

    const unitVal = UNIT_MAP[token];
    if (unitVal !== undefined) {
      current += unitVal;
      continue;
    }

    const magVal = MAGNITUDE_MAP[token];
    if (magVal !== undefined) {
      if (magVal === 100) {
        // "hundred" multiplies the running subtotal (e.g. three hundred → 300)
        current = (current === 0 ? 1 : current) * 100;
      } else {
        // "thousand" / "million" / "billion" — flush current into result
        result += (current === 0 ? 1 : current) * magVal;
        current = 0;
      }
      continue;
    }

    // Unrecognised token (e.g. a stray word) — bail out, leave text unchanged
    return null;
  }

  return result + current;
}

// =============================================================================
// FORMATTER
// =============================================================================

/**
 * Format a parsed cardinal number:
 * - ≥ 1,000 → comma-separated groups ("1,000", "42,360", "1,000,000")
 * - < 1,000 → plain digits ("123", "39", "7")
 */
export function formatCardinal(n: number): string {
  if (n >= 1000) {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  return n.toString();
}

// =============================================================================
// PUBLIC API
// =============================================================================

// Standalone words that should NOT be converted when they appear alone.
// "one" is used as an impersonal pronoun ("does one recite", "one must") and
// "two" reads naturally as prose ("recites two blessings") far more often than
// as a numeric quantity that benefits from digit form. Both were absent from
// the former static lookup table for the same reason.
const STANDALONE_EXCLUSIONS = new Set(['one', 'two']);

const FRACTION_DENOMINATORS: Record<string, number> = {
  half: 2, halves: 2, third: 3, thirds: 3, quarter: 4, quarters: 4,
  fourth: 4, fourths: 4, fifth: 5, fifths: 5, sixth: 6, sixths: 6,
  seventh: 7, sevenths: 7, eighth: 8, eighths: 8, ninth: 9, ninths: 9,
  tenth: 10, tenths: 10,
};
const FRACTION_GLYPHS: Record<string, string> = {
  '1/2': '½', '1/3': '⅓', '2/3': '⅔', '1/4': '¼', '3/4': '¾',
  '1/5': '⅕', '2/5': '⅖', '3/5': '⅗', '4/5': '⅘',
  '1/6': '⅙', '5/6': '⅚', '1/7': '⅐', '1/8': '⅛',
  '3/8': '⅜', '5/8': '⅝', '7/8': '⅞', '1/9': '⅑', '1/10': '⅒',
};
const MIXED_SEPARATOR = '[\\s\\-\\u2010\\u2011]+';
const MIXED_WHOLE = `(?:(?:a|an)${MIXED_SEPARATOR}(?=(?:${[...VALID_A_TARGETS].join('|')})\\b))?` +
  `(?:${CARDINAL_ALT})(?:${MIXED_SEPARATOR}(?:and${MIXED_SEPARATOR})?(?:${CARDINAL_ALT}))*`;
const MIXED_NUMBER_PATTERN = new RegExp(
  `\\b(${MIXED_WHOLE}|\\d+(?:,\\d{3})*)` +
  `${MIXED_SEPARATOR}and${MIXED_SEPARATOR}(a|an|one|two|three|four|five|six|seven|eight|nine)` +
  `${MIXED_SEPARATOR}(${Object.keys(FRACTION_DENOMINATORS).sort((a, b) => b.length - a.length).join('|')})\\b`,
  'gi',
);

/**
 * Consume the entire mixed number BEFORE term replacement can turn only its
 * tail into digits. Reuses cardinal parsing for arbitrary whole-number parts.
 * HTML attributes are deliberately excluded; inline tags remain untouched.
 */
export function parseMixedNumbers(text: string): string {
  return text.split(/(<[^>]*>)/g).map(part => {
    if (part.startsWith('<')) return part;
    return part.replace(MIXED_NUMBER_PATTERN, (match, whole: string, numerator: string, denominator: string) => {
      const n = /^(a|an)$/i.test(numerator) ? 1 : UNIT_MAP[numerator.toLowerCase()];
      const d = FRACTION_DENOMINATORS[denominator.toLowerCase()];
      if (!n || n >= d) return match;
      // "between twelve and twelve and a half": only the last number is
      // the whole part; earlier numbers are left for parseNumbers.
      const wholeSegments = /^\d/.test(whole) ? [] : splitAdjacentNumbers(whole);
      if (wholeSegments.length > 1) {
        const last = wholeSegments[wholeSegments.length - 1];
        const prefix = whole.slice(0, last.start);
        whole = last.text;
        const lastValue = tryParseCardinal(whole.replace(/[\u2010\u2011]/g, '-'));
        if (lastValue === null) return match;
        return prefix + formatCardinal(lastValue) + (FRACTION_GLYPHS[`${n}/${d}`] ?? ` ${n}/${d}`);
      }
      const value = /^\d/.test(whole) ? Number(whole.replace(/,/g, '')) : tryParseCardinal(whole.replace(/[\u2010\u2011]/g, '-'));
      if (value === null || !Number.isSafeInteger(value)) return match;
      const fraction = FRACTION_GLYPHS[`${n}/${d}`] ?? ` ${n}/${d}`;
      return formatCardinal(value) + fraction;
    });
  }).join('');
}

const TENS_WORDS: Record<string, number> = {
  twenty: 20, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};
const UNIT_ORDINALS: Record<string, number> = {
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5,
  sixth: 6, seventh: 7, eighth: 8, ninth: 9,
};
const COMPOUND_ORDINAL_PATTERN = new RegExp(
  `\\b(one\\s+)?(${Object.keys(TENS_WORDS).join('|')})-` +
  `(${Object.keys(UNIT_ORDINALS).join('|')}|[1-9](?:st|nd|rd|th))\\b(?=(\\s+of\\b)?)`,
  'gi',
);

function ordinalSuffix(n: number): string {
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return 'th';
  return ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th';
}

/**
 * Convert hyphenated compound ordinals ("sixty-first", or "forty-8th" after
 * the term table turned "eighth" into "8th") into one ordinal ("61st", "48th").
 * Without this the cardinal parser glued the parts as "60-first" / "40-8th".
 * "one sixty-fourth of" is a fraction and becomes "1/64th of".
 */
export function parseCompoundOrdinals(text: string): string {
  return text.replace(COMPOUND_ORDINAL_PATTERN,
    (match, one: string | undefined, tens: string, unit: string, of: string | undefined) => {
      const u = UNIT_ORDINALS[unit.toLowerCase()] ?? Number(unit[0]);
      const n = TENS_WORDS[tens.toLowerCase()] + u;
      const ordinal = `${n}${ordinalSuffix(n)}`;
      if (one && of) return `1/${ordinal}`;
      return (one ?? '') + ordinal;
    });
}

/**
 * Replace all English cardinal number-word sequences in `text` with their
 * digit equivalents. Sequences that cannot be parsed are left unchanged.
 *
 * Must be called AFTER the combined term-replacement lookup so that fractions
 * and special idioms ("three and one-third" → "3⅓") are consumed first.
 */
export function parseNumbers(text: string): string {
  return text.replace(NUMBER_SEQUENCE_PATTERN, (match) => {
    const segments = splitAdjacentNumbers(match);
    if (segments.length === 1) return convertSingleNumber(match);

    const gaps = segments.slice(1).map((s, i) =>
      match.slice(segments[i].start + segments[i].text.length, s.start));
    if (gaps.every(g => /\band\b/i.test(g))) {
      // Separate numbers joined by "and" ("between twenty and sixty",
      // "six and six"): convert each one on its own, never add them up.
      // If any part is a standalone "one"/"two", keep the whole phrase in
      // words so we don't print a half-converted "two and 3".
      if (segments.some(s => STANDALONE_EXCLUSIONS.has(s.text.toLowerCase().trim()))) {
        return match;
      }
      let out = '';
      segments.forEach((s, i) => {
        out += convertSingleNumber(s.text);
        if (i < gaps.length) out += gaps[i];
      });
      return out;
    }

    // Numbers placed directly side by side ("seven thirty-day months"):
    // keep the leading count(s) as words and convert only the final one,
    // so the text reads "seven 30-day" rather than "37-day" or "7 30-day".
    const last = segments[segments.length - 1];
    return match.slice(0, last.start) + convertSingleNumber(last.text);
  });
}

function convertSingleNumber(match: string): string {
  // Skip standalone "one" / "two" — too ambiguous in prose.
  const lower = match.toLowerCase().trim();
  if (STANDALONE_EXCLUSIONS.has(lower)) return match;

  const value = tryParseCardinal(match);
  return value !== null ? formatCardinal(value) : match;
}

type NumberWordKind = 'unit' | 'teen' | 'tens' | 'hundred' | 'large';

function numberWordKind(word: string): NumberWordKind | null {
  const w = word.toLowerCase();
  if (w === 'hundred') return 'hundred';
  if (MAGNITUDE_MAP[w] !== undefined) return 'large';
  const v = UNIT_MAP[w];
  if (v === undefined) return null;
  if (v < 10) return 'unit';
  if (v < 20) return 'teen';
  return 'tens';
}

/**
 * The sequence regex greedily joins any adjacent number words, so
 * "seven thirty-day" was read as one number (37). Real English cardinals
 * only allow certain word orders: tens + unit ("thirty-seven"), unit + "and"
 * + tens for biblical inversions ("seven and thirty"), and anything around
 * hundred/thousand. Split the match wherever two number words cannot belong
 * to the same number. Returns one segment when the sequence is coherent.
 */
function splitAdjacentNumbers(match: string): { start: number; text: string }[] {
  const wordRe = /[a-z]+/gi;
  const words: { word: string; start: number; end: number }[] = [];
  let m: RegExpExecArray | null;
  while ((m = wordRe.exec(match)) !== null) {
    words.push({ word: m[0], start: m.index, end: m.index + m[0].length });
  }

  const segments: { start: number; text: string }[] = [];
  let segStart = 0;
  let prevKind: NumberWordKind | null = null;
  let prevEnd = 0;
  let sawAnd = false;

  for (const w of words) {
    const lower = w.word.toLowerCase();
    if (lower === 'and') { sawAnd = true; continue; }
    if (lower === 'a' || lower === 'an') continue;
    const kind = numberWordKind(lower);
    if (kind === null) return [{ start: 0, text: match }];

    if (prevKind !== null && !canFollow(prevKind, kind, sawAnd)) {
      segments.push({ start: segStart, text: match.slice(segStart, prevEnd) });
      segStart = w.start;
    }
    prevKind = kind;
    prevEnd = w.end;
    sawAnd = false;
  }
  segments.push({ start: segStart, text: match.slice(segStart) });
  return segments;
}

function canFollow(prev: NumberWordKind, next: NumberWordKind, viaAnd: boolean): boolean {
  if (next === 'hundred' || next === 'large') return true;
  if (prev === 'hundred' || prev === 'large') return true;
  if (prev === 'tens' && next === 'unit') return true;        // thirty-seven
  if (prev === 'unit' && next === 'tens' && viaAnd) return true; // seven and thirty
  return false;
}
