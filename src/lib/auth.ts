import crypto from "crypto";
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "sp_admin_session";
export const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export interface AdminUserPayload {
  id: string;
  email: string;
  username: string;
}

export interface SessionTokenPayload extends AdminUserPayload {
  iat: number;
  exp: number;
}

export function getAdminCredentialsConfig() {
  return {
    username: (process.env.ADMIN_USERNAME || "sandeep").trim().toLowerCase(),
    email: (process.env.ADMIN_EMAIL || "sandeepjat.cse@gmail.com").trim().toLowerCase(),
    passwordHash: process.env.ADMIN_PASSWORD_HASH?.trim() || "",
    sessionSecret: process.env.SESSION_SECRET?.trim() || "",
  };
}

export function isAuthConfigured(): boolean {
  const cfg = getAdminCredentialsConfig();
  return Boolean(cfg.passwordHash && cfg.sessionSecret.length >= 32);
}

/**
 * Derives the session signing key from BOTH SESSION_SECRET and ADMIN_PASSWORD_HASH.
 * Changing ADMIN_PASSWORD_HASH automatically invalidates all prior session cookies.
 */
export function deriveSessionSigningKey(
  sessionSecret: string,
  passwordHash: string
): Buffer {
  return crypto
    .createHmac("sha256", sessionSecret)
    .update(passwordHash)
    .digest();
}

export function signSessionPayload(
  payload: SessionTokenPayload,
  sessionSecret: string,
  passwordHash: string
): string {
  const key = deriveSessionSigningKey(sessionSecret, passwordHash);
  const encoded = Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
  const sig = crypto.createHmac("sha256", key).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySignedSessionToken(
  token: string,
  sessionSecret: string,
  passwordHash: string
): SessionTokenPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    if (!encoded || !sig) return null;

    const key = deriveSessionSigningKey(sessionSecret, passwordHash);
    const expectedSig = crypto
      .createHmac("sha256", key)
      .update(encoded)
      .digest("base64url");

    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    ) as SessionTokenPayload;

    if (!payload.exp || Date.now() >= payload.exp) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return h.get("x-real-ip")?.trim() || "unknown";
}

export async function createAdminSession(user: AdminUserPayload) {
  const cfg = getAdminCredentialsConfig();
  if (!cfg.passwordHash || cfg.sessionSecret.length < 32) {
    throw new Error("Authentication secrets are not configured.");
  }

  const now = Date.now();
  const expiresAt = new Date(now + SESSION_TTL_MS);
  const payload: SessionTokenPayload = {
    ...user,
    iat: now,
    exp: expiresAt.getTime(),
  };

  const token = signSessionPayload(payload, cfg.sessionSecret, cfg.passwordHash);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });

  return { expiresAt };
}

export async function getAdminSession() {
  try {
    const cfg = getAdminCredentialsConfig();
    if (!cfg.passwordHash || cfg.sessionSecret.length < 32) {
      return null;
    }

    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;

    const payload = verifySignedSessionToken(
      rawToken,
      cfg.sessionSecret,
      cfg.passwordHash
    );
    if (!payload) return null;

    return {
      expiresAt: new Date(payload.exp),
      user: {
        id: payload.id,
        email: payload.email,
        username: payload.username,
      },
    };
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  return getAdminSession();
}

export function unauthorizedResponse() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function destroyCurrentSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function verifySameOrigin(request: Request): Promise<boolean> {
  const method = request.method.toUpperCase();
  if (["GET", "HEAD", "OPTIONS"].includes(method)) return true;

  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const host = request.headers.get("host");
  if (!host) return false;

  if (origin) {
    if (origin === "null") return false;
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }

  if (referer) {
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }

  return true;
}
