export type CacheReadResult<T> = {
  source: "fresh" | "stale" | "provider";
  value: T;
};

type CacheEntry<T> = {
  expiresAt: number;
  staleUntil: number;
  value?: T;
  pending?: Promise<T>;
};

export class StaleWhileRevalidateCache<T> {
  private readonly entries = new Map<string, CacheEntry<T>>();

  async read(
    key: string,
    options: {
      now?: number;
      ttlMs: number;
      staleMs: number;
      load: () => Promise<T>;
    }
  ): Promise<CacheReadResult<T>> {
    const now = options.now ?? Date.now();
    const existing = this.entries.get(key);

    if (existing?.value !== undefined && existing.expiresAt > now) {
      return { source: "fresh", value: existing.value };
    }

    if (existing?.pending) {
      return { source: "provider", value: await existing.pending };
    }

    const pending = options.load();
    this.entries.set(key, {
      ...existing,
      expiresAt: existing?.expiresAt ?? 0,
      staleUntil: existing?.staleUntil ?? 0,
      pending,
    });

    if (existing?.value !== undefined && existing.staleUntil > now) {
      pending
        .then((value) => this.remember(key, value, now, options.ttlMs, options.staleMs))
        .catch(() => this.entries.set(key, existing));
      return { source: "stale", value: existing.value };
    }

    const value = await pending;
    this.remember(key, value, now, options.ttlMs, options.staleMs);
    return { source: "provider", value };
  }

  private remember(key: string, value: T, now: number, ttlMs: number, staleMs: number) {
    this.entries.set(key, {
      expiresAt: now + ttlMs,
      staleUntil: now + ttlMs + staleMs,
      value,
    });
  }
}
