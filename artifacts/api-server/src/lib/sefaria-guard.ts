import { quotaClient } from './chat-quota';
import { logger } from './logger';

// Count upstream work, not visitors. A cached hit costs nothing; expensive
// autocomplete fan-out consumes the dictionary budget, not the reader's.
const limits = { dictionary: 30, text: 60, calendar: 4, search: 15 };
type Group = keyof typeof limits;
export function groupFor(url: string): Group {
  const path = new URL(url).pathname;
  if (/^\/api\/(words|v3\/texts\/(Ben%20Yehuda|BDB|Jastrow))/i.test(path)) return 'dictionary';
  if (path.startsWith('/api/calendars')) return 'calendar';
  return path.startsWith('/api/search/') ? 'search' : 'text';
}

// Bounded dimensions only. Never include search terms, remote bodies or stacks.
const counts = new Map<string, number>();
let flush: NodeJS.Timeout | undefined;
export function recordFailure(group: Group | 'quota', status: number | string) {
  const key = `${group}:${status}`;
  const n = counts.get(key) ?? 0;
  counts.set(key, n + 1);
  if (!n) logger.warn({ group, status }, 'Sefaria request failure');
  if (!flush) flush = setTimeout(() => {
    logger.warn({ counts: Object.fromEntries(counts) }, 'Sefaria failures in last minute');
    counts.clear();
    flush = undefined;
  }, 60_000).unref();
}

// Separate, fixed keys in the existing atomic quota store. No user identifiers
// or text are persisted. Do not alter chat's limits or its fail-closed policy.
type Client = Awaited<ReturnType<typeof quotaClient>>;
export async function sharePause(client: Client, group: Group, seconds: number) {
  await client.query(`INSERT INTO chat_usage_limits (key, used, resets_at)
    VALUES ($2, 1, clock_timestamp() + $1 * interval '1 second')
    ON CONFLICT (key) DO UPDATE SET resets_at = greatest(chat_usage_limits.resets_at, excluded.resets_at)`, [seconds, `sefaria:pause:${group}`]);
}
export async function reserve(client: Client, group: Group): Promise<number> {
  const result = await client.query(`WITH pause AS (
    SELECT ceil(extract(epoch FROM resets_at - clock_timestamp())) AS delay
    FROM chat_usage_limits WHERE key = $3 AND resets_at > clock_timestamp()
  ), admitted AS (
    INSERT INTO chat_usage_limits AS q (key, used, resets_at)
    SELECT $1, 1, clock_timestamp() + interval '10 seconds' WHERE NOT EXISTS (SELECT FROM pause)
    ON CONFLICT (key) DO UPDATE SET
      used = CASE WHEN q.resets_at <= clock_timestamp() THEN 1 ELSE q.used + 1 END,
      resets_at = CASE WHEN q.resets_at <= clock_timestamp() THEN excluded.resets_at ELSE q.resets_at END
    WHERE q.resets_at <= clock_timestamp() OR q.used < $2 RETURNING used
  ) SELECT coalesce((SELECT delay FROM pause), CASE WHEN EXISTS (SELECT FROM admitted) THEN 0 ELSE 10 END) AS wait`,
    [`sefaria:${group}`, limits[group], `sefaria:pause:${group}`]);
  return Number(result.rows[0].wait);
}

let dbBackoff = 0;
async function coordinate(action: (client: Client) => Promise<number | void>) {
  if (process.env.NODE_ENV !== 'production' || Date.now() < dbBackoff) return;
  let timer: NodeJS.Timeout | undefined;
  try {
    return await Promise.race([
      quotaClient().then(action),
      new Promise<never>((_, reject) => { timer = setTimeout(reject, 500); }),
    ]);
  } catch {
    // Database trouble should not take readers offline. Keep the local limits.
    dbBackoff = Date.now() + 30_000;
    recordFailure('quota', 'local-only');
  } finally { clearTimeout(timer); }
}

export class SefariaGuard {
  private groups = new Map<Group, GroupGuard>();

  private forGroup(group: Group) {
    let guard = this.groups.get(group);
    if (!guard) {
      guard = new GroupGuard(group);
      this.groups.set(group, guard);
    }
    return guard;
  }

  admit(group: Group) { return this.forGroup(group).admit(); }
  finish(group: Group, status: number, retryAfter?: string | null) {
    return this.forGroup(group).finish(status, retryAfter);
  }
}

class GroupGuard {
  constructor(private readonly group: Group) {}
  private bucket = { end: 0, used: 0 };
  private until = 0;
  private probing = false;
  private failures: number[] = [];
  private strikes = 0;

  async admit() {
    const group = this.group;
    const now = Date.now();
    if (this.until > now) return Math.ceil((this.until - now) / 1000);
    if (this.probing) return 5;
    let bucket = this.bucket;
    if (now >= bucket.end) {
      bucket = { end: now + 10_000, used: 0 };
      this.bucket = bucket;
    }
    if (++bucket.used > limits[group]) return Math.ceil((bucket.end - now) / 1000);
    // After a pause, let one request per instance check for recovery.
    if (this.until) this.probing = true;
    const wait = await coordinate(client => reserve(client, group));
    if (wait || this.until > Date.now()) {
      this.probing = false;
      return Math.max(wait || 0, Math.ceil((this.until - Date.now()) / 1000));
    }
    return 0;
  }

  finish(status: number, retryAfter?: string | null) {
    const group = this.group;
    const now = Date.now();
    const probe = this.probing;
    this.probing = false;
    if (status !== 429 && status < 500) {
      if (probe) { this.until = this.strikes = 0; this.failures = []; }
      return;
    }
    recordFailure(group, status);
    this.failures = this.failures.filter(t => t > now - 10_000);
    this.failures.push(now);
    if (status !== 429 && !probe && this.failures.length < 3) return;
    const seconds = retryAfter && /^\d+$/.test(retryAfter) ? Number(retryAfter)
      : Math.ceil((Date.parse(retryAfter || '') - now) / 1000) || 0;
    if (this.until <= now) this.strikes = Math.min(this.strikes + 1, 4);
    const delay = Math.max((status === 429 ? 5 : 3) * 2 ** (this.strikes - 1), Number.isSafeInteger(seconds) ? seconds : 0);
    if (now + delay * 1000 > this.until) {
      this.until = now + delay * 1000;
      void coordinate(client => sharePause(client, group, delay));
    }
    return Math.ceil((this.until - now) / 1000);
  }
}
