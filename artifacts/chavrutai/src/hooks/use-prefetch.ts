import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { prefetchPaused, sefariaAPI } from "@/lib/sefaria";
import type { TalmudLocation } from "@/types/talmud";
import { getNextPage, getPreviousPage, type TalmudPage } from "@workspace/shared-data/talmud-navigation";

function getNextLocation(location: TalmudLocation): TalmudLocation | null {
  const currentPage: TalmudPage = {
    tractate: location.tractate,
    folio: location.folio,
    side: location.side
  };
  
  const next = getNextPage(currentPage);
  if (!next) return null;
  
  return { ...location, folio: next.folio, side: next.side };
}

function getPrevLocation(location: TalmudLocation): TalmudLocation | null {
  const currentPage: TalmudPage = {
    tractate: location.tractate,
    folio: location.folio,
    side: location.side
  };
  
  const prev = getPreviousPage(currentPage);
  if (!prev) return null;
  
  return { ...location, folio: prev.folio, side: prev.side };
}

export function usePrefetchAdjacentPages(location: TalmudLocation, enabled = true) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled || prefetchPaused()) return;
    const prefetchWithDelay = (loc: TalmudLocation, delay: number) => {
      const timeoutId = setTimeout(() => {
        if (prefetchPaused() || document.hidden || queryClient.isFetching({queryKey: ['/api/text']})) return;
        const queryKey = ['/api/text', loc.work, loc.tractate, loc.chapter, loc.folio, loc.side];
        
        const existingData = queryClient.getQueryData(queryKey);
        if (!existingData) {
          // Don't coalesce a foreground navigation with a cache-only miss.
          void sefariaAPI.getText(loc, true).then(text => {
            if (text && !queryClient.getQueryState(queryKey)) queryClient.setQueryData(queryKey, text);
          }).catch(() => { /* Optional cache warming never retries. */ });
        }
      }, delay);
      return timeoutId;
    };

    const timeouts: NodeJS.Timeout[] = [];
    
    const nextLoc = getNextLocation(location);
    if (nextLoc) {
      timeouts.push(prefetchWithDelay(nextLoc, 1000));
    }
    
    const prevLoc = getPrevLocation(location);
    if (prevLoc) {
      timeouts.push(prefetchWithDelay(prevLoc, 2000));
    }

    return () => {
      timeouts.forEach(clearTimeout);
    };
  }, [enabled, location.work, location.tractate, location.folio, location.side, queryClient]);
}
