import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertCircle, Home, ChevronLeft, ChevronRight } from "lucide-react";
import { SectionedBilingualDisplay } from "@/components/text/sectioned-bilingual-display";
import { HebrewSelectionLookup } from "@/components/text/hebrew-selection-lookup";
import { PageNavigation } from "@/components/navigation/page-navigation";
import { HamburgerMenu } from "@/components/navigation/hamburger-menu";
import { CenteredBreadcrumbNav } from "@/components/navigation/centered-breadcrumb-nav";
import { BreadcrumbNavigation, breadcrumbHelpers } from "@/components/navigation/breadcrumb-navigation";
import { PageShell } from "@/components/layout/page-shell";
import { ExternalLinksFooter } from "@/components/external-links-footer";
import { ReferencePanel } from "@/components/text/reference-panel";
import { usePreferences } from "@/context/preferences-context";
import { useSEO, generateSEOData } from "@/hooks/use-seo";
import { usePrefetchAdjacentPages } from "@/hooks/use-prefetch";
import { preloadChapterData } from "@/lib/chapter-data";
import type { TalmudLocation } from "@/types/talmud";
import { sefariaAPI, retryText, textRetryDelay, TextLoadError } from "@/lib/sefaria";
import { normalizeDisplayTractateName, isValidTractate, getTractateSlug } from "@workspace/shared-data/tractates";
import { isValidPage } from "@workspace/shared-data/talmud-navigation";
import { getOpeningDescription } from "@workspace/text-processing";
import NotFound from "@/pages/not-found";
import { trackPublishingEvent } from "@/lib/publishing-analytics";

function ReaderRetry({ error, automatic, retry }: { error: Error; automatic: boolean; retry: () => void }) {
  const until = error instanceof TextLoadError && (error.status === 429 || error.wait > 0)
    ? error.retryAt : 0;
  const [now, setNow] = useState(Date.now);
  const seconds = Math.max(0, Math.ceil((until - now) / 1000));
  useEffect(() => {
    if (!seconds) return;
    const timer = setTimeout(() => setNow(Date.now()), Math.min(1000, Math.max(0, until - Date.now())));
    return () => clearTimeout(timer);
  }, [now, seconds, until]);
  return (
    <Alert className="mb-6">
      <AlertCircle className="h-4 w-4" />
      <AlertDescription>
        {error instanceof TextLoadError ? error.message : "Failed to load text."}{" "}
        {automatic ? (seconds ? `Retrying automatically in ${seconds}s.` : "Retrying…") : (
          <Button variant="outline" size="sm" disabled={seconds > 0} onClick={retry} className="ml-2">
            {seconds ? `Retry in ${seconds}s` : "Retry"}
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}

export default function TractateView() {
  const { tractate, folio } = useParams<{ tractate: string; folio: string }>();
  const [location, setLocation] = useLocation();
  const { preferences } = usePreferences();

  // Parse folio parameter (e.g., "2a" -> folio: 2, side: "a")
  const parsedFolio = folio ? parseInt(folio.slice(0, -1)) : 2;
  const parsedSide = folio ? folio.slice(-1) as 'a' | 'b' : 'a';
  
  // Validation checks (done before hooks would violate rules, so we use derived state)
  const isInvalidTractate = tractate && !isValidTractate(tractate);
  const isInvalidPage = tractate && folio && !isValidPage(tractate, parsedFolio, parsedSide);
  
  const [talmudLocation, setTalmudLocation] = useState<TalmudLocation>({
    work: "Talmud Bavli",
    tractate: tractate ? normalizeDisplayTractateName(tractate) : "Berakhot",
    chapter: 1,
    folio: parsedFolio,
    side: parsedSide
  });

  const [currentSection, setCurrentSection] = useState<number>(1);
  const lastTrackedTextRef = useRef("");
  const passageRoot = useRef<HTMLDivElement>(null);
  const engagedTextRef = useRef("");
  

  // Preload chapter data for current tractate (dynamic import)
  useEffect(() => {
    if (tractate) {
      preloadChapterData(tractate);
    }
  }, [tractate]);

  // Update location when URL params change
  useEffect(() => {
    if (tractate && folio) {
      const normalizedTractate = normalizeDisplayTractateName(tractate);
      const folioNum = parseInt(folio.slice(0, -1));
      const side = folio.slice(-1) as 'a' | 'b';
      
      if (!isNaN(folioNum) && (side === 'a' || side === 'b')) {
        setTalmudLocation({
          work: "Talmud Bavli",
          tractate: normalizedTractate,
          chapter: 1,
          folio: folioNum,
          side
        });
      }
    }
  }, [tractate, folio]);

  // Fetch current text (skip if invalid)
  const { 
    data: text, 
    isLoading, 
    failureReason,
    isFetching,
    error, 
    refetch 
  } = useQuery({
    queryKey: ['/api/text', talmudLocation.work, talmudLocation.tractate, talmudLocation.chapter, talmudLocation.folio, talmudLocation.side],
    queryFn: () => sefariaAPI.getText(talmudLocation),
    enabled: !isInvalidTractate && !isInvalidPage,
    retry: retryText,
    retryDelay: textRetryDelay,
  });
  const waiting = isFetching && failureReason instanceof TextLoadError &&
    (failureReason.status === 429 || failureReason.wait > 0) ? failureReason : null;
  usePrefetchAdjacentPages(talmudLocation, !!text && !error && !isFetching);

  // SEO: once the text loads, describe the page by its opening sentence —
  // the same snippet the server sends crawlers — instead of the generic
  // template, so the rendered page doesn't overwrite it.
  const openingDescription = useMemo(
    () => getOpeningDescription(text?.englishSections?.[0] ?? null),
    [text],
  );
  const folioSEO = generateSEOData.folioPage(talmudLocation.tractate, talmudLocation.folio, talmudLocation.side);
  useSEO(openingDescription
    ? { ...folioSEO, description: openingDescription, ogDescription: openingDescription }
    : folioSEO);

  useEffect(() => {
    if (!text) return;
    const key = `${talmudLocation.tractate}:${talmudLocation.folio}${talmudLocation.side}`;
    if (lastTrackedTextRef.current === key) return;
    lastTrackedTextRef.current = key;
    trackPublishingEvent('reader_text_opened', {
      corpus: 'talmud',
      tractate: talmudLocation.tractate,
      folio: talmudLocation.folio,
      side: talmudLocation.side,
    });
  }, [text, talmudLocation.tractate, talmudLocation.folio, talmudLocation.side]);

  const trackReaderEngaged = useCallback((trigger: 'active_30s' | 'section_interaction') => {
    if (!text) return;
    const key = `${talmudLocation.tractate}:${talmudLocation.folio}${talmudLocation.side}`;
    if (engagedTextRef.current === key) return;
    engagedTextRef.current = key;
    trackPublishingEvent('reader_engaged', {
      corpus: 'talmud',
      tractate: talmudLocation.tractate,
      folio: talmudLocation.folio,
      side: talmudLocation.side,
      trigger,
    });
  }, [text, talmudLocation.tractate, talmudLocation.folio, talmudLocation.side]);

  useEffect(() => {
    if (!text) return;

    let visibleSince = document.visibilityState === 'visible' ? performance.now() : null;
    let visibleDuration = 0;
    let timeoutId: number | undefined;

    const schedule = () => {
      if (engagedTextRef.current === `${talmudLocation.tractate}:${talmudLocation.folio}${talmudLocation.side}`) {
        return;
      }
      const remaining = Math.max(0, 30_000 - visibleDuration);
      timeoutId = window.setTimeout(() => trackReaderEngaged('active_30s'), remaining);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        visibleSince = performance.now();
        schedule();
        return;
      }

      if (visibleSince !== null) {
        visibleDuration += performance.now() - visibleSince;
        visibleSince = null;
      }
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
        timeoutId = undefined;
      }
    };

    if (visibleSince !== null) schedule();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [
    text,
    talmudLocation.tractate,
    talmudLocation.folio,
    talmudLocation.side,
    trackReaderEngaged,
  ]);
  
  // Show 404 for invalid tractate or page (after all hooks are called)
  if (isInvalidTractate || isInvalidPage) {
    return <NotFound />;
  }

  const handleLocationChange = (newLocation: TalmudLocation) => {
    setTalmudLocation(newLocation);
    // Clear hash when changing pages
    window.history.pushState(null, '', window.location.pathname);
    setCurrentSection(1);
    // Update URL to match new location
    const tractateSlug = getTractateSlug(newLocation.tractate);
    const folioSlug = `${newLocation.folio}${newLocation.side}`;
    setLocation(`/talmud/${tractateSlug}/${folioSlug}`);
  };

  const handleSectionChange = (section: number) => {
    setCurrentSection(section);
  };

  const handleSectionVisible = (section: number) => {
    setCurrentSection(section);
  };

  const handleGoHome = () => {
    setLocation('/');
  };

  if (!tractate || !folio) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Alert className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Invalid URL format. Please check the tractate and folio parameters.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <PageShell
      header={
        <header className="sticky top-0 z-50 bg-background border-b border-border">
          <div className="max-w-5xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between gap-4">
              {/* Left Section: Hamburger Menu */}
              <div className="flex items-center flex-shrink-0">
                <HamburgerMenu onLocationChange={handleLocationChange} />
              </div>

              {/* Center Section: Centered Breadcrumb Navigation */}
              <div className="flex-1 flex items-center justify-center min-w-0">
                <CenteredBreadcrumbNav location={talmudLocation} onLocationChange={handleLocationChange} />
              </div>
            </div>
          </div>
        </header>
      }
      mainClassName={`max-w-4xl px-4 py-6 text-size-${preferences.textSize} hebrew-font-${preferences.hebrewFont} english-font-${preferences.englishFont} layout-${preferences.layout}`}
    >

        <h1 className="sr-only">{talmudLocation.tractate} {talmudLocation.folio}{talmudLocation.side} - Talmud Bavli</h1>

        {/* Breadcrumb: Home > Talmud > Tractate > Chapter > Folio */}
        <BreadcrumbNavigation items={breadcrumbHelpers.tractateView(talmudLocation.tractate, talmudLocation.folio, talmudLocation.side)} />

        {/* Error State */}
        {waiting ? <ReaderRetry error={waiting} automatic retry={refetch} /> :
          error && !isFetching && <ReaderRetry error={error} automatic={false} retry={refetch} />}

        {/* Loading State */}
        {isLoading && !waiting && (
          <div className="space-y-4 mb-6">
            <div className="h-4 bg-muted rounded animate-pulse"></div>
            <div className="h-4 bg-muted rounded animate-pulse w-3/4"></div>
            <div className="h-4 bg-muted rounded animate-pulse w-1/2"></div>
          </div>
        )}

        {/* Text Content */}
        {text && !isLoading && (
          <div className="space-y-6" ref={passageRoot} tabIndex={-1}>
            <HebrewSelectionLookup key={`${text.tractate}-${text.folio}${text.side}`} root={passageRoot} />
            {/* Section numeral links */}
            {(() => {
              const totalSections = Math.max(
                (text.hebrewSections || [text.hebrewText]).length,
                (text.englishSections || [text.englishText]).length
              );
              return totalSections > 1 ? (
                <>
                <p className="text-center text-xs text-muted-foreground mb-1">Jump to section:</p>
                <div className="flex flex-wrap gap-2 justify-center py-3">
                  {Array.from({ length: totalSections }, (_, i) => (
                    <a
                      key={i + 1}
                      href={`#${i + 1}`}
                      onClick={() => trackReaderEngaged('section_interaction')}
                      className="inline-flex items-center justify-center min-w-[2.25rem] h-9 px-2 rounded-sm border border-border text-sm text-foreground hover:bg-secondary transition-colors"
                      title={`Go to section ${i + 1}`}
                    >
                      {i + 1}
                    </a>
                  ))}
                </div>
                </>
              ) : null;
            })()}
            <SectionedBilingualDisplay 
              enableHebrewLookup
              text={text} 
              onSectionVisible={handleSectionVisible}
              onSectionInteraction={() => trackReaderEngaged('section_interaction')}
            />
            <ReferencePanel
              englishSections={text.englishSections || [text.englishText]}
            />
            {text.edition === 'davidson' && (
              <p className="mt-8 text-sm leading-relaxed text-muted-foreground">
                William Davidson digital edition of the{" "}
                <a className="underline" href="https://korenpub.com/collections/the-noe-edition-koren-talmud-bavli-1">Koren Noé Talmud</a>,
                with commentary by Rabbi Adin Even-Israel Steinsaltz. Aramaic vocalization by Dicta.{" "}
                English and vocalized Aramaic via{" "}
                <a className="underline" href={`https://www.sefaria.org/${encodeURIComponent(text.sefariaRef ?? '')}`}>Sefaria</a>
                {" "}(<a className="underline" href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC</a>).
                Wording, punctuation and layout adapted by Bekiut.
              </p>
            )}
          </div>
        )}

        {/* Page Navigation */}
        <div className="mt-8 pt-6 border-t border-border">
          <PageNavigation 
            location={talmudLocation} 
            onLocationChange={handleLocationChange}
          />
        </div>

        {/* External Links Footer */}
        <ExternalLinksFooter 
          tractate={talmudLocation.tractate}
          folio={talmudLocation.folio}
          side={talmudLocation.side}
        />
    </PageShell>
  );
}