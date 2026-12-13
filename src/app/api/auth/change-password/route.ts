import { NextResponse } from "next/server";
import {
  getAdminCredentialsConfig,
  requireAdmin,
  unauthorizedResponse,
  verifySameOrigin,
} from "@/lib/auth";
import {
  hashPassword,
  validatePasswordStrength,
  verifyPassword,
} from "@/lib/password";
import { changePasswordSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const session = await requireAdmin();
  if (!session) return unauthorizedResponse();

  const body = await request.json().catch(() => null);
  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  const { currentPassword, newPassword } = parsed.data;
  const strength = validatePasswordStrength(newPassword);
  if (!strength.valid) {
    return NextResponse.json(
      { error: strength.errors.join(" ") },
      { status: 400 }
    );
  }

  if (currentPassword === newPassword) {
    return NextResponse.json(
      { error: "New password must differ from current password." },
      { status: 400 }
    );
  }

  const cfg = getAdminCredentialsConfig();
  const currentValid = await verifyPassword(cfg.passwordHash, currentPassword);
  if (!currentValid) {
    return NextResponse.json(
      { error: "Current password is incorrect." },
      { status: 400 }
    );
  }

  const newHash = await hashPassword(newPassword);

  return NextResponse.json({
    ok: true,
    newHash,
    pendingEnvUpdate: true,
    message:
      "New Argon2id hash generated. Your password is NOT permanently changed until you update ADMIN_PASSWORD_HASH in your environment variables and redeploy. Once updated, all existing sessions will automatically become invalid.",
  });
}
