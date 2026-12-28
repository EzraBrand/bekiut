import { useEffect, useState } from 'react';
import {
  useGetDafYomi, useGetWeeklyParsha, type GetDafYomi200, type GetWeeklyParsha200,
} from '@workspace/api-client-react';
import { studyCalendar } from '@/lib/stored-pages';

const jerusalem = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit',
});

// Change the query key at Jerusalem midnight, including when the browser
// wakes from a suspended tab. Checking the date does not poll the API.
function useCalendarOptions<T>(path: string, kind: "daf" | "reading") {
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
  const queryFn = () => studyCalendar<T>(kind, day);
  return {query: {queryKey: [path, day], queryFn, staleTime: 5 * 60_000, retry: 1, refetchOnWindowFocus: true}};
}

export function useTodaysDaf() {
  return useGetDafYomi(useCalendarOptions<GetDafYomi200>('/api/daf-yomi', 'daf'));
}
export function useWeeklyReading() {
  return useGetWeeklyParsha(useCalendarOptions<GetWeeklyParsha200>('/api/weekly-parsha', 'reading'));
}
