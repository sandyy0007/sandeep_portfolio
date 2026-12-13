import { NextResponse } from "next/server";
import {
  createAdminSession,
  getAdminCredentialsConfig,
  getClientIp,
  isAuthConfigured,
  verifySameOrigin,
} from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { checkLoginRateLimit, recordLoginAttempt } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    if (!(await verifySameOrigin(request))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (!isAuthConfigured()) {
      return NextResponse.json(
        {
          error:
            "Admin authentication is not configured. Set ADMIN_PASSWORD_HASH and SESSION_SECRET in environment variables.",
        },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter both username/email and password." },
        { status: 400 }
      );
    }

    const identifier = parsed.data.identifier.trim().toLowerCase();
    const password = parsed.data.password;
    const ipAddress = await getClientIp();

    const rate = await checkLoginRateLimit(identifier, ipAddress);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many failed login attempts. Try again in ${Math.ceil(
            rate.retryAfterSeconds / 60
          )} minute(s).`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const cfg = getAdminCredentialsConfig();
    const idMatches = identifier === cfg.username || identifier === cfg.email;
    const pwMatches = idMatches
      ? await verifyPassword(cfg.passwordHash, password)
      : false;

    if (!idMatches || !pwMatches) {
      await recordLoginAttempt(identifier, ipAddress, false);
      return NextResponse.json(
        { error: "Invalid credentials." },
        { status: 401 }
      );
    }

    await recordLoginAttempt(identifier, ipAddress, true);
    const user = {
      id: "admin",
      email: cfg.email,
      username: cfg.username,
    };
    await createAdminSession(user);

    return NextResponse.json({ ok: true, user });
  } catch {
    return NextResponse.json(
      { error: "Authentication error." },
      { status: 500 }
    );
  }
}
