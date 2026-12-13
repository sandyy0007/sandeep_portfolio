import { NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse, verifySameOrigin } from "@/lib/auth";
import {
  deleteMediaFromGitHub,
  isGitHubConfigured,
  uploadMediaToGitHub,
} from "@/lib/github-storage";
import { validateUploadContent, validateUploadFile } from "@/lib/media-validation";

function decodeKeyFromId(id: string): string | null {
  try {
    const key = Buffer.from(id, "base64url").toString("utf-8");
    if (!key.startsWith("public/uploads/") || key.includes("..")) {
      return null;
    }
    return key;
  } catch {
    return null;
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const session = await requireAdmin();
  if (!session) return unauthorizedResponse();

  if (!isGitHubConfigured()) {
    return NextResponse.json(
      { error: "GITHUB_TOKEN is not configured." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const repoPath = decodeKeyFromId(id);
  if (!repoPath) {
    return NextResponse.json({ error: "Invalid asset ID" }, { status: 400 });
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const validationError = validateUploadFile(file.type, file.size, file.name);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const contentError = validateUploadContent(buffer, file.type);
  if (contentError) {
    return NextResponse.json({ error: contentError }, { status: 400 });
  }
  const asset = await uploadMediaToGitHub({
    repoPath,
    buffer,
    commitMessage: `cms: replace media ${repoPath}`,
  });

  return NextResponse.json({ asset });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const session = await requireAdmin();
  if (!session) return unauthorizedResponse();

  if (!isGitHubConfigured()) {
    return NextResponse.json(
      { error: "GITHUB_TOKEN is not configured." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const repoPath = decodeKeyFromId(id);
  if (!repoPath) {
    return NextResponse.json({ error: "Invalid asset ID" }, { status: 400 });
  }

  await deleteMediaFromGitHub(repoPath, `cms: delete media ${repoPath}`);
  return NextResponse.json({ ok: true });
}
