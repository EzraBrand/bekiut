export type ChapterEditions = { hebrew: [string, string]; english: [string, string] };

function Edition({ value: [title, license] }: { value: [string, string] }) {
  const slug = license.startsWith('CC-') ? license.slice(3).toLowerCase() : '';
  return <>{title}{title.startsWith('William Davidson') && ' (Koren Noé, Rabbi Adin Even-Israel Steinsaltz)'} ({slug ? (
    <a className="underline" href={`https://creativecommons.org/licenses/${slug}/4.0/`}>{license}</a>
  ) : license})</>;
}

export function ChapterAttribution({ editions, source }: { editions: ChapterEditions; source: string }) {
  return (
    <p className="mt-8 text-sm leading-relaxed text-muted-foreground">
      Hebrew: <Edition value={editions.hebrew} />. English: <Edition value={editions.english} />.{' '}
      Via <a className="underline" href={`https://www.sefaria.org/${encodeURIComponent(source.replaceAll(' ', '_'))}`}>Sefaria</a>.
      {' '}Bekiut adapts wording, punctuation and layout. Each language retains its own license.
    </p>
  );
}
