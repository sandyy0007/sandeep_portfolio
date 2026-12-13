import crypto from "crypto";
import { NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse, verifySameOrigin } from "@/lib/auth";
import {
  isGitHubConfigured,
  listGitHubMedia,
  uploadMediaToGitHub,
} from "@/lib/github-storage";
import {
  sanitizeFilename,
  validateUploadContent,
  validateUploadFile,
} from "@/lib/media-validation";

export async function GET(request: Request) {
  const session = await requireAdmin();
  if (!session) return unauthorizedResponse();

  const url = new URL(request.url);
  const category = url.searchParams.get("category") || undefined;

  const assets = await listGitHubMedia(category);
  return NextResponse.json({
    assets,
    storageConfigured: isGitHubConfigured(),
  });
}

export async function POST(request: Request) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const session = await requireAdmin();
  if (!session) return unauthorizedResponse();

  if (!isGitHubConfigured()) {
    return NextResponse.json(
      {
        error:
          "GITHUB_TOKEN is not configured. Set GITHUB_TOKEN in your environment variables to upload media.",
      },
      { status: 503 }
    );
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Invalid multipart form data" }, { status: 400 });
  }

  const file = formData.get("file");
  const category = String(formData.get("category") || "general")
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 40) || "general";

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
  const safeName = sanitizeFilename(file.name || "asset");
  const uniquePrefix = crypto.randomBytes(4).toString("hex");
  const repoPath = `public/uploads/${category}/${Date.now()}-${uniquePrefix}-${safeName}`;

  const asset = await uploadMediaToGitHub({
    repoPath,
    buffer,
    commitMessage: `cms: upload media ${safeName} (${category})`,
  });

  return NextResponse.json({ asset }, { status: 201 });
}
