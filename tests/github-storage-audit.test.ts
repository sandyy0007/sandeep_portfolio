import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  assertSafeContentFilename,
  assertSafeUploadPath,
  ConflictError,
  updateContentJson,
  writeContentJson,
} from "@/lib/github-storage";
import { validateUploadContent, validateUploadFile } from "@/lib/media-validation";
import { projectSchema } from "@/lib/validation";

describe("GitHub Storage Concurrency, Merge, Errors, and Path Traversal", () => {
  const originalEnv = { ...process.env };
  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env.GITHUB_TOKEN = "test-token-not-real";
    process.env.GITHUB_OWNER = "sandyy0007";
    process.env.GITHUB_REPO = "sandeep_portfolio";
    process.env.GITHUB_BRANCH = "main";
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("preserves both concurrent updates to different items in the same JSON file after 409", async () => {
    // Simulated remote GitHub file state
    let remoteSha = "sha-0";
    let remoteItems = [
      { id: "p1", title: "Project 1" },
      { id: "p2", title: "Project 2" },
    ];

    let adminBFirstPut = true;

    global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method || "GET";
      expect(url).toContain("/repos/sandyy0007/sandeep_portfolio/contents/content/projects.json");

      if (method === "GET") {
        const b64 = Buffer.from(JSON.stringify(remoteItems)).toString("base64");
        return new Response(JSON.stringify({ sha: remoteSha, content: b64 }), {
          status: 200,
        });
      }

      const body = JSON.parse(String(init?.body));
      expect(body.branch).toBe("main");

      // Simulate Admin A committing right before Admin B's first PUT
      if (adminBFirstPut) {
        adminBFirstPut = false;
        remoteItems = [
          { id: "p1", title: "Project 1 (Updated by Admin A)" },
          { id: "p2", title: "Project 2" },
        ];
        remoteSha = "sha-1-by-A";
        return new Response(JSON.stringify({ message: "SHA mismatch" }), {
          status: 409,
        });
      }

      if (body.sha !== remoteSha) {
        return new Response(JSON.stringify({ message: "SHA mismatch" }), {
          status: 409,
        });
      }

      remoteItems = JSON.parse(
        Buffer.from(body.content, "base64").toString("utf-8")
      );
      remoteSha = "sha-2-by-B";
      return new Response(JSON.stringify({ commit: { sha: "commit-merged" } }), {
        status: 200,
      });
    }) as typeof fetch;

    const result = await updateContentJson<Array<{ id: string; title: string }>>(
      "projects.json",
      (latest) =>
        latest.map((item) =>
          item.id === "p2"
            ? { ...item, title: "Project 2 (Updated by Admin B)" }
            : item
        ),
      "cms: update Project 2"
    );

    expect(result.commitSha).toBe("commit-merged");
    // Neither Admin A's nor Admin B's update was lost
    expect(remoteItems).toEqual([
      { id: "p1", title: "Project 1 (Updated by Admin A)" },
      { id: "p2", title: "Project 2 (Updated by Admin B)" },
    ]);
  });

  it("throws ConflictError (409) when target item was deleted concurrently", async () => {
    global.fetch = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      if ((init?.method || "GET") === "GET") {
        const b64 = Buffer.from(JSON.stringify([{ id: "p1", title: "Only P1" }])).toString(
          "base64"
        );
        return new Response(JSON.stringify({ sha: "sha-latest", content: b64 }), {
          status: 200,
        });
      }
      return new Response("Should not reach PUT", { status: 500 });
    }) as typeof fetch;

    await expect(
      updateContentJson<Array<{ id: string; title: string }>>(
        "projects.json",
        (latest) => {
          const exists = latest.some((x) => x.id === "p2");
          if (!exists) {
            throw new ConflictError("Project was deleted concurrently.");
          }
          return latest;
        },
        "cms: update deleted project"
      )
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("throws ConflictError (409) when writeContentJson encounters a 409 without blind retry", async () => {
    let putCalls = 0;
    global.fetch = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      if ((init?.method || "GET") === "GET") {
        const b64 = Buffer.from("[]").toString("base64");
        return new Response(JSON.stringify({ sha: "sha-0", content: b64 }), {
          status: 200,
        });
      }
      putCalls += 1;
      return new Response(JSON.stringify({ message: "Conflict" }), { status: 409 });
    }) as typeof fetch;

    await expect(
      writeContentJson("projects.json", [], "cms: single-attempt write")
    ).rejects.toBeInstanceOf(ConflictError);
    expect(putCalls).toBe(1);
  });

  it("fails cleanly on GitHub API rate limit or network failure", async () => {
    global.fetch = vi.fn(async () => {
      return new Response("API rate limit exceeded", { status: 403 });
    }) as typeof fetch;

    await expect(
      writeContentJson("projects.json", [], "cms: test rate limit")
    ).rejects.toThrow(/GitHub API read failed \(403\)/);

    global.fetch = vi.fn(async () => {
      throw new Error("Network down");
    }) as typeof fetch;

    await expect(
      writeContentJson("projects.json", [], "cms: test network error")
    ).rejects.toThrow(/Network down/);
  });

  it("blocks path traversal in content filenames and upload paths", () => {
    expect(() => assertSafeContentFilename("../.env")).toThrow();
    expect(() => assertSafeContentFilename("sub/projects.json")).toThrow();
    expect(() => assertSafeContentFilename("projects.json")).not.toThrow();

    expect(() => assertSafeUploadPath("public/uploads/../secret.txt")).toThrow();
    expect(() => assertSafeUploadPath("src/app/page.tsx")).toThrow();
    expect(() => assertSafeUploadPath("public/uploads/projects/img.png")).not.toThrow();
  });
});

describe("Upload Magic-Bytes, Extension, and XSS Protections", () => {
  it("validates extensions and magic bytes", () => {
    expect(validateUploadFile("image/png", 100, "evil.html")).not.toBeNull();
    expect(validateUploadFile("image/png", 100, "photo.png")).toBeNull();

    const fakePng = Buffer.from("<html><script>alert(1)</script></html>");
    expect(validateUploadContent(fakePng, "image/png")).not.toBeNull();

    const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]);
    expect(validateUploadContent(validPng, "image/png")).toBeNull();

    const validPdf = Buffer.from("%PDF-1.7\n...");
    expect(validateUploadContent(validPdf, "application/pdf")).toBeNull();

    const xssSvg = Buffer.from('<svg onload="alert(1)"><script>alert(2)</script></svg>');
    expect(validateUploadContent(xssSvg, "image/svg+xml")).not.toBeNull();
  });

  it("rejects javascript: URLs in project schema", () => {
    const res = projectSchema.safeParse({
      title: "Test",
      subtitle: "Sub",
      category: "Full-Stack",
      overview: "Overview",
      problemStatement: "Problem",
      proposedSolution: "Solution",
      myContribution: "Me",
      teamType: "Individual",
      challenges: "None",
      statusLabel: "Completed",
      githubUrl: "javascript:alert(1)",
    });
    expect(res.success).toBe(false);
  });
});
