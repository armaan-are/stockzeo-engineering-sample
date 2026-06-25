export type RateLimitOptions = {
  key: string;
  limit: number;
  now?: number;
  windowMs: number;
};

export type RateLimitResult = {
  limited: boolean;
  remaining: number;
  resetAt: number;
};

type Bucket = {
  count: number;
  resetAt: number;
};

export class SlidingWindowRateLimiter {
  private readonly buckets = new Map<string, Bucket>();

  check(options: RateLimitOptions): RateLimitResult {
    const now = options.now ?? Date.now();
    const bucket = this.buckets.get(options.key);

    if (!bucket || bucket.resetAt <= now) {
      const resetAt = now + options.windowMs;
      this.buckets.set(options.key, { count: 1, resetAt });
      return { limited: false, remaining: Math.max(0, options.limit - 1), resetAt };
    }

    if (bucket.count >= options.limit) {
      return { limited: true, remaining: 0, resetAt: bucket.resetAt };
    }

    bucket.count += 1;

    return {
      limited: false,
      remaining: Math.max(0, options.limit - bucket.count),
      resetAt: bucket.resetAt,
    };
  }
}

export function buildRateLimitKey(scope: string, identity: { userId?: string; ip?: string }) {
  return `${scope}:${identity.userId || identity.ip || "anonymous"}`;
}
