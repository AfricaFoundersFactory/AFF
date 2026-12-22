import { createHash } from "node:crypto";

type BucketEntry = {
  timestamps: number[];
};

const buckets = new Map<string, BucketEntry>();

export type RateLimitOptions = {
  bucket: string;
  key: string;
  limit: number;
  windowMs: number;
  nowMs?: number;
};

export function checkRateLimit(options: RateLimitOptions): { allowed: boolean; retryAfterSeconds: number } {
  const now = options.nowMs ?? Date.now();
  const cutoff = now - options.windowMs;
  const mapKey = `${options.bucket}::${options.key}`;

  const entry = buckets.get(mapKey) ?? { timestamps: [] };
  const recent = entry.timestamps.filter((t) => t > cutoff);

  if (recent.length >= options.limit) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + options.windowMs - now) / 1000));
    buckets.set(mapKey, { timestamps: recent });
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  buckets.set(mapKey, { timestamps: recent });

  // Opportunistic cleanup to keep memory bounded
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) {
      if (v.timestamps.every((t) => t <= cutoff)) {
        buckets.delete(k);
      }
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function hashClientIdentifier(raw: string | null | undefined): string {
  const normalized = (raw ?? "anonymous").split(",")[0]?.trim() || "anonymous";
  return createHash("sha256").update(`aff-rl:${normalized}`).digest("hex").slice(0, 24);
}

export function isHoneypotFilled(honeypotValue: string | null | undefined): boolean {
  return Boolean(honeypotValue && honeypotValue.trim().length > 0);
}

export function __resetRateLimitForTests(): void {
  buckets.clear();
}
