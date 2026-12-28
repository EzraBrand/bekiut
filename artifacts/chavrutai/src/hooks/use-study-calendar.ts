import { useEffect, useState } from 'react';
import { useGetDafYomi, useGetWeeklyParsha } from '@workspace/api-client-react';

const jerusalem = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit',
});

// Change the query key at Jerusalem midnight, including when the browser
// wakes from a suspended tab. Checking the date does not poll the API.
function useCalendarOptions(path: string) {
  const [day, setDay] = useState(() => jerusalem.format(Date.now()));
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function check() {
      clearTimeout(timer);
      const now = Date.now();
      setDay(jerusalem.format(now));
      timer = setTimeout(check, 60_000 - now % 60_000);
    }
    check();
    document.addEventListener('visibilitychange', check);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);
  return {query: {queryKey: [path, day], staleTime: 5 * 60_000, retry: 1, refetchOnWindowFocus: true}};
}

export function useTodaysDaf() {
  return useGetDafYomi(useCalendarOptions('/api/daf-yomi'));
}
export function useWeeklyReading() {
  return useGetWeeklyParsha(useCalendarOptions('/api/weekly-parsha'));
}
