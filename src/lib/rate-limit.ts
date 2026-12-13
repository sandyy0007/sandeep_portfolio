import crypto from "crypto";
import { cookies } from "next/headers";

const RATE_LIMIT_COOKIE = "sp_rl";
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 5;

interface RateCookiePayload {
  failures: number[];
}

// Secondary in-memory sliding window (protects warm serverless instances against cookie-stripping bots)
const memoryFailures = new Map<string, number[]>();

function getSigningKey(): string {
  return process.env.SESSION_SECRET?.trim() || "fallback-non-auth-rl-key";
}

function signRatePayload(payload: RateCookiePayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningKey())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyRatePayload(raw: string | undefined): number[] {
  if (!raw) return [];
  try {
    const [encoded, sig] = raw.split(".");
    if (!encoded || !sig) return [];
    const expected = crypto
      .createHmac("sha256", getSigningKey())
      .update(encoded)
      .digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return [];
    }
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    ) as RateCookiePayload;
    const cutoff = Date.now() - WINDOW_MS;
    return Array.isArray(parsed.failures)
      ? parsed.failures.filter((ts) => typeof ts === "number" && ts >= cutoff)
      : [];
  } catch {
    return [];
  }
}

export interface RateLimitStatus {
  allowed: boolean;
  retryAfterSeconds: number;
  remaining: number;
}

export async function checkLoginRateLimit(
  identifier: string,
  ipAddress: string
): Promise<RateLimitStatus> {
  const cutoff = Date.now() - WINDOW_MS;
  const key = `${ipAddress}:${identifier.trim().toLowerCase()}`;

  // 1. Check in-memory sliding window
  const memList = (memoryFailures.get(key) || []).filter((ts) => ts >= cutoff);
  memoryFailures.set(key, memList);

  // 2. Check signed HTTP-only cookie
  const cookieStore = await cookies();
  const cookieList = verifyRatePayload(cookieStore.get(RATE_LIMIT_COOKIE)?.value);

  const effectiveCount = Math.max(memList.length, cookieList.length);
  if (effectiveCount >= MAX_ATTEMPTS) {
    const oldest = Math.min(
      memList[0] ?? Date.now(),
      cookieList[0] ?? Date.now()
    );
    const retryAfterMs = Math.max(1000, oldest + WINDOW_MS - Date.now());
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
      remaining: 0,
    };
  }

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: MAX_ATTEMPTS - effectiveCount,
  };
}

export async function recordLoginAttempt(
  identifier: string,
  ipAddress: string,
  success: boolean
) {
  const now = Date.now();
  const cutoff = now - WINDOW_MS;
  const key = `${ipAddress}:${identifier.trim().toLowerCase()}`;
  const cookieStore = await cookies();

  if (success) {
    memoryFailures.delete(key);
    cookieStore.delete(RATE_LIMIT_COOKIE);
    return;
  }

  const memList = (memoryFailures.get(key) || []).filter((ts) => ts >= cutoff);
  memList.push(now);
  memoryFailures.set(key, memList);

  const cookieList = verifyRatePayload(cookieStore.get(RATE_LIMIT_COOKIE)?.value);
  cookieList.push(now);

  cookieStore.set(RATE_LIMIT_COOKIE, signRatePayload({ failures: cookieList }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: Math.ceil(WINDOW_MS / 1000),
  });
}
