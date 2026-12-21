import { gematriya, HDate } from '@hebcal/core';
import { DafYomi } from '@hebcal/learning';
import { getLeyningOnDate } from '@hebcal/leyning';
import { getTractateSlug } from '@workspace/shared-data/tractates';

const jerusalem = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit',
});

function civilDay(now: Date) {
  const date = jerusalem.format(now);
  const [year, month, day] = date.split('-').map(Number);
  // HDate reads local date components, not the instant. Reconstruct the
  // Jerusalem date at noon so a server in another time zone gets the same day.
  return { date, day: new HDate(new Date(year, month - 1, day, 12)) };
}

const names: Record<string,string> = {
  Berachot: 'Berakhot', 'Rosh Hashana': 'Rosh Hashanah', Gitin: 'Gittin',
  'Baba Kamma': 'Bava Kamma', 'Baba Metzia': 'Bava Metzia', 'Baba Batra': 'Bava Batra',
  Bechorot: 'Bekhorot', Arachin: 'Arakhin', Midot: 'Middot',
};

// Vilna pagination outside the Bavli reader. Opening references checked
// against Sefaria's cycle 14 calendar (March–April 2021 and March 2027).
const shekalim = [
  '1.1#1','1.1#35','1.4#3','1.4#35','2.3#1','2.4#23','3.1#11',
  '3.2#21','4.1#2','4.2#15','4.4#1','4.4#42','5.1#30','5.3#8',
  '6.1#14','6.2#1','6.3#14','6.4#31','7.2#18','7.3#39','8.3#2',
];
function dafHref(name: string, page: number) {
  if (name === 'Shekalim') return `/yerushalmi/Shekalim/${shekalim[page-2]}`;
  if (name === 'Kinnim') return `/mishnah/Kinnim/${['2#1','3#1','3#5'][page-23]}`;
  if (name === 'Middot') return `/mishnah/Middot/${['1#1','2#3','3#3','4#3'][page-34]}`;
  return `/talmud/${getTractateSlug(name)}/${page}a`;
}

export function getDafYomi(now = new Date()) {
  const {date, day} = civilDay(now);
  const daf = new DafYomi(day);
  const name = names[daf.getName()] ?? daf.getName();
  const page = Number(daf.getBlatt());
  if (!Number.isInteger(page)) throw new Error('Invalid Daf Yomi folio');
  const ref = `${name} ${page}`;
  return {titleEn: ref, titleHe: daf.render('he'), ref, url: `${name.replaceAll(' ','_')}.${page}`,
    date, href: dafHref(name,page)};
}

const hebrewBooks: Record<string,string> = {
  Genesis:'בראשית', Exodus:'שמות', Leviticus:'ויקרא', Numbers:'במדבר', Deuteronomy:'דברים',
};
export function getWeeklyParsha(now = new Date()) {
  // Include today on Shabbat. Israel's festival schedule can differ from the diaspora.
  const shabbat = civilDay(now).day.onOrAfter(6);
  const reading = getLeyningOnDate(shabbat, true);
  if (!reading || !('summary' in reading)) throw new Error('No Shabbat reading');
  // Exclude additional scrolls, maftir and megillot from the main Torah range.
  const ref = reading.summary.split(/[;,]/)[0];
  const match = /^(\w+) (\d+):(\d+)-(?:(\d+):)?(\d+)$/.exec(ref);
  if (!match || !hebrewBooks[match[1]]) throw new Error(`Unexpected Torah reading: ${ref}`);
  const [,book,chapter,verse] = match;
  const heRef = ref.replace(book,hebrewBooks[book]).replace(/\d+/g, n => gematriya(Number(n)));
  return {titleEn: reading.name.en, titleHe: reading.name.he, ref, heRef, href:`/bible/${book}/${chapter}#${verse}`};
}
