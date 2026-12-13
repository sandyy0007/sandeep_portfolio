import { NextResponse } from "next/server";
import { destroyCurrentSession, verifySameOrigin } from "@/lib/auth";

export async function POST(request: Request) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await destroyCurrentSession();
  return NextResponse.json({ ok: true });
}
