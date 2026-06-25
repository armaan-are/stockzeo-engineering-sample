import assert from "node:assert/strict";
import test from "node:test";

import { StaleWhileRevalidateCache } from "../src/core/market-cache.ts";
import { buildRateLimitKey, SlidingWindowRateLimiter } from "../src/core/rate-limit.ts";

test("rate limiter blocks requests after the configured window limit", () => {
  const limiter = new SlidingWindowRateLimiter();
  const key = buildRateLimitKey("trade", { userId: "user-1" });

  assert.equal(limiter.check({ key, limit: 2, windowMs: 1000, now: 0 }).limited, false);
  assert.equal(limiter.check({ key, limit: 2, windowMs: 1000, now: 10 }).limited, false);
  assert.equal(limiter.check({ key, limit: 2, windowMs: 1000, now: 20 }).limited, true);
  assert.equal(limiter.check({ key, limit: 2, windowMs: 1000, now: 1001 }).limited, false);
});

test("market cache serves stale values while refreshing in the background", async () => {
  const cache = new StaleWhileRevalidateCache<number>();
  let loads = 0;

  const first = await cache.read("quote:AAPL", {
    now: 0,
    ttlMs: 100,
    staleMs: 1000,
    load: async () => {
      loads += 1;
      return 125;
    },
  });

  assert.deepEqual(first, { source: "provider", value: 125 });

  const stale = await cache.read("quote:AAPL", {
    now: 150,
    ttlMs: 100,
    staleMs: 1000,
    load: async () => {
      loads += 1;
      return 126;
    },
  });

  assert.deepEqual(stale, { source: "stale", value: 125 });

  await new Promise((resolve) => setTimeout(resolve, 0));

  const fresh = await cache.read("quote:AAPL", {
    now: 160,
    ttlMs: 100,
    staleMs: 1000,
    load: async () => {
      loads += 1;
      return 127;
    },
  });

  assert.deepEqual(fresh, { source: "fresh", value: 126 });
  assert.equal(loads, 2);
});
