import fs from "fs/promises";
import path from "path";

const SAFE_CONTENT_FILENAME_RE = /^[a-z0-9-]+\.json$/;
const SAFE_UPLOAD_PATH_RE = /^public\/uploads\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9._-]+$/;

export class ConflictError extends Error {
  status = 409;
  constructor(message = "Concurrent modification conflict. Please reload and try again.") {
    super(message);
    this.name = "ConflictError";
  }
}

export function assertSafeContentFilename(filename: string): string {
  if (!SAFE_CONTENT_FILENAME_RE.test(filename) || filename.includes("..")) {
    throw new Error(`Invalid content filename: ${filename}`);
  }
  return filename;
}

export function assertSafeUploadPath(repoPath: string): string {
  if (
    !SAFE_UPLOAD_PATH_RE.test(repoPath) ||
    repoPath.includes("..") ||
    repoPath.includes("//")
  ) {
    throw new Error(`Invalid upload path: ${repoPath}`);
  }
  return repoPath;
}

export function getGitHubConfig() {
  return {
    token: process.env.GITHUB_TOKEN?.trim() || "",
    owner: process.env.GITHUB_OWNER?.trim() || "sandyy0007",
    repo: process.env.GITHUB_REPO?.trim() || "sandeep_portfolio",
    branch: process.env.GITHUB_BRANCH?.trim() || "main",
  };
}

export function isGitHubConfigured(): boolean {
  const cfg = getGitHubConfig();
  return Boolean(cfg.token && cfg.owner && cfg.repo);
}

function githubHeaders(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "Sandeep-Portfolio-CMS",
  };
}

async function getGitHubFile(repoPath: string): Promise<{ sha: string; content: string } | null> {
  const { token, owner, repo, branch } = getGitHubConfig();
  if (!token) return null;

  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${repoPath}?ref=${encodeURIComponent(
    branch
  )}`;

  const res = await fetch(url, {
    headers: githubHeaders(token),
    cache: "no-store",
  });

  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`GitHub API read failed (${res.status}) for ${repoPath}`);
  }

  const data = (await res.json()) as { sha: string; content?: string };
  const decoded = data.content
    ? Buffer.from(data.content.replace(/\n/g, ""), "base64").toString("utf-8")
    : "";
  return { sha: data.sha, content: decoded };
}

export async function readContentJson<T>(filename: string): Promise<T> {
  assertSafeContentFilename(filename);
  const repoPath = `content/${filename}`;
  const { token, owner, repo, branch } = getGitHubConfig();

  if (token) {
    try {
      const url = `https://api.github.com/repos/${owner}/${repo}/contents/${repoPath}?ref=${encodeURIComponent(
        branch
      )}`;
      const res = await fetch(url, {
        headers: githubHeaders(token),
        next: { tags: ["portfolio"], revalidate: 60 },
      });

      if (res.ok) {
        const data = (await res.json()) as { content?: string };
        if (data.content) {
          const decoded = Buffer.from(
            data.content.replace(/\n/g, ""),
            "base64"
          ).toString("utf-8");
          return JSON.parse(decoded) as T;
        }
      }
    } catch (err) {
      console.warn(`GitHub read fallback for ${repoPath}:`, err);
    }
  }

  const localPath = path.join(process.cwd(), "content", filename);
  const raw = await fs.readFile(localPath, "utf-8");
  return JSON.parse(raw) as T;
}

export async function readContentJsonFresh<T>(filename: string): Promise<T> {
  assertSafeContentFilename(filename);
  const repoPath = `content/${filename}`;
  if (isGitHubConfigured()) {
    const file = await getGitHubFile(repoPath);
    if (file) {
      return JSON.parse(file.content) as T;
    }
  }

  const localPath = path.join(process.cwd(), "content", filename);
  const raw = await fs.readFile(localPath, "utf-8");
  return JSON.parse(raw) as T;
}

/**
 * Performs an atomic read-modify-write against GitHub.
 * On a 409 SHA conflict, re-reads the latest repository content, reapplies `mutator`,
 * validates the result if `validate` is provided, and retries with the new SHA.
 * Never retries stale JSON with a new SHA.
 */
export async function updateContentJson<T>(
  filename: string,
  mutator: (latest: T) => T | Promise<T>,
  commitMessage: string,
  options?: {
    validate?: (merged: T) => void;
    maxRetries?: number;
  }
): Promise<{ data: T; commitSha: string }> {
  assertSafeContentFilename(filename);
  const { token, owner, repo, branch } = getGitHubConfig();
  if (!token) {
    throw new Error(
      "GITHUB_TOKEN is not configured. Set GITHUB_TOKEN in your environment variables to commit CMS changes."
    );
  }

  const repoPath = `content/${filename}`;
  const maxRetries = options?.maxRetries ?? 2;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const current = await getGitHubFile(repoPath);
    const currentData: T = current
      ? (JSON.parse(current.content) as T)
      : (JSON.parse(
          await fs.readFile(path.join(process.cwd(), "content", filename), "utf-8")
        ) as T);

    const nextData = await mutator(currentData);
    if (options?.validate) {
      options.validate(nextData);
    }

    const serialized = JSON.stringify(nextData, null, 2) + "\n";
    const base64Content = Buffer.from(serialized, "utf-8").toString("base64");

    const url = `https://api.github.com/repos/${owner}/${repo}/contents/${repoPath}`;
    const res = await fetch(url, {
      method: "PUT",
      headers: {
        ...githubHeaders(token),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: commitMessage,
        content: base64Content,
        branch,
        ...(current?.sha ? { sha: current.sha } : {}),
      }),
    });

    if (res.status === 409) {
      if (attempt < maxRetries) {
        continue;
      }
      throw new ConflictError(
        `Concurrent update conflict on content/${filename}. Please reload and try again.`
      );
    }

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`GitHub commit failed (${res.status}): ${errText.slice(0, 200)}`);
    }

    const result = (await res.json()) as { commit?: { sha?: string } };
    return { data: nextData, commitSha: result.commit?.sha || "" };
  }

  throw new ConflictError(
    `Concurrent update conflict on content/${filename}. Please reload and try again.`
  );
}

/**
 * Single-attempt write (never blindly retries stale JSON on 409).
 */
export async function writeContentJson<T>(
  filename: string,
  data: T,
  commitMessage: string
): Promise<{ commitSha: string }> {
  const res = await updateContentJson<T>(filename, () => data, commitMessage, {
    maxRetries: 0,
  });
  return { commitSha: res.commitSha };
}

export interface GitHubMediaItem {
  id: string;
  key: string;
  url: string;
  filename: string;
  category: string;
  sizeBytes: number;
}

export async function listGitHubMedia(categoryFilter?: string): Promise<GitHubMediaItem[]> {
  const { token, owner, repo, branch } = getGitHubConfig();
  if (!token) return [];

  const url = `https://api.github.com/repos/${owner}/${repo}/git/trees/${encodeURIComponent(
    branch
  )}?recursive=1`;

  const res = await fetch(url, {
    headers: githubHeaders(token),
    cache: "no-store",
  });

  if (!res.ok) return [];

  const data = (await res.json()) as {
    tree?: Array<{ path: string; type: string; sha: string; size?: number }>;
  };

  const items: GitHubMediaItem[] = [];
  for (const node of data.tree || []) {
    if (node.type !== "blob" || !node.path.startsWith("public/uploads/")) continue;
    const parts = node.path.split("/");
    const category = parts[2] || "general";
    if (categoryFilter && categoryFilter !== "all" && category !== categoryFilter) {
      continue;
    }
    const filename = parts[parts.length - 1] || node.path;
    items.push({
      id: Buffer.from(node.path).toString("base64url"),
      key: node.path,
      url: `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${node.path}`,
      filename,
      category,
      sizeBytes: node.size || 0,
    });
  }

  return items.reverse();
}

export async function uploadMediaToGitHub(params: {
  repoPath: string;
  buffer: Buffer;
  commitMessage: string;
}): Promise<GitHubMediaItem> {
  assertSafeUploadPath(params.repoPath);
  const { token, owner, repo, branch } = getGitHubConfig();
  if (!token) {
    throw new Error("GITHUB_TOKEN is not configured.");
  }

  const existing = await getGitHubFile(params.repoPath);
  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${params.repoPath}`;
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      ...githubHeaders(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: params.commitMessage,
      content: params.buffer.toString("base64"),
      branch,
      ...(existing?.sha ? { sha: existing.sha } : {}),
    }),
  });

  if (res.status === 409) {
    throw new ConflictError("Concurrent media upload conflict. Please retry.");
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`GitHub media upload failed (${res.status}): ${errText.slice(0, 200)}`);
  }

  const parts = params.repoPath.split("/");
  return {
    id: Buffer.from(params.repoPath).toString("base64url"),
    key: params.repoPath,
    url: `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${params.repoPath}`,
    filename: parts[parts.length - 1] || params.repoPath,
    category: parts[2] || "general",
    sizeBytes: params.buffer.length,
  };
}

export async function deleteMediaFromGitHub(
  repoPath: string,
  commitMessage: string
): Promise<void> {
  assertSafeUploadPath(repoPath);
  const { token, owner, repo, branch } = getGitHubConfig();
  if (!token) {
    throw new Error("GITHUB_TOKEN is not configured.");
  }

  const existing = await getGitHubFile(repoPath);
  if (!existing) return;

  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${repoPath}`;
  const res = await fetch(url, {
    method: "DELETE",
    headers: {
      ...githubHeaders(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: commitMessage,
      sha: existing.sha,
      branch,
    }),
  });

  if (res.status === 409) {
    throw new ConflictError("Media file was modified concurrently. Please reload.");
  }

  if (!res.ok) {
    throw new Error(`GitHub media delete failed (${res.status})`);
  }
}
