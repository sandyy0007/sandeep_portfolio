import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import {
  hashPassword,
  validatePasswordStrength,
  verifyPassword,
} from "@/lib/password";
import {
  signSessionPayload,
  verifySignedSessionToken,
} from "@/lib/auth";
import {
  changePasswordSchema,
  customSectionSchema,
  projectSchema,
} from "@/lib/validation";
import { sanitizeFilename, validateUploadFile } from "@/lib/media-validation";
import { getFallbackPortfolioData } from "@/lib/portfolio-data";

describe("Database-Free Authentication & Derived Session Security", () => {
  it("hashes passwords with Argon2id using unique salts and verifies accurately", async () => {
    const pw = "Str0ng!Portfolio#2026";
    const hash1 = await hashPassword(pw);
    const hash2 = await hashPassword(pw);

    expect(hash1).toMatch(/^\$argon2id\$/);
    expect(hash1).not.toBe(hash2);
    expect(await verifyPassword(hash1, pw)).toBe(true);
    expect(await verifyPassword(hash1, "WrongPassword!123")).toBe(false);
  });

  it("enforces strong password rules", () => {
    expect(validatePasswordStrength("short").valid).toBe(false);
    expect(validatePasswordStrength("alllowercase123!").valid).toBe(false);
    expect(validatePasswordStrength("ALLUPPERCASE123!").valid).toBe(false);
    expect(validatePasswordStrength("NoNumbersHere!").valid).toBe(false);
    expect(validatePasswordStrength("NoSpecialChar123").valid).toBe(false);
    expect(validatePasswordStrength("Valid$Pass2026!").valid).toBe(true);
  });

  it("signs sessions with derived key and invalidates them when password hash changes", () => {
    const secret = "0123456789abcdef0123456789abcdef0123456789abcdef";
    const hashA = "$argon2id$v=19$m=65536,t=3,p=1$saltA$hashA";
    const hashB = "$argon2id$v=19$m=65536,t=3,p=1$saltB$hashB";

    const token = signSessionPayload(
      {
        id: "admin",
        email: "sandeepjat.cse@gmail.com",
        username: "sandeep",
        iat: Date.now(),
        exp: Date.now() + 60_000,
      },
      secret,
      hashA
    );

    expect(verifySignedSessionToken(token, secret, hashA)?.username).toBe("sandeep");
    // Changing ADMIN_PASSWORD_HASH invalidates all prior tokens
    expect(verifySignedSessionToken(token, secret, hashB)).toBeNull();
    // Tampering invalidates token
    expect(verifySignedSessionToken(`${token}x`, secret, hashA)).toBeNull();
  });

  it("rejects expired session tokens", () => {
    const secret = "0123456789abcdef0123456789abcdef0123456789abcdef";
    const hash = "$argon2id$v=19$m=65536,t=3,p=1$salt$hash";
    const expiredToken = signSessionPayload(
      {
        id: "admin",
        email: "sandeepjat.cse@gmail.com",
        username: "sandeep",
        iat: Date.now() - 10_000,
        exp: Date.now() - 1_000,
      },
      secret,
      hash
    );

    expect(verifySignedSessionToken(expiredToken, secret, hash)).toBeNull();
  });
});

describe("CMS Zod Validation & Custom Fields", () => {
  it("validates projects with all 10 custom field types", () => {
    const result = projectSchema.safeParse({
      title: "Test Project",
      subtitle: "Short summary",
      category: "Full-Stack",
      featured: true,
      overview: "Detailed overview",
      problemStatement: "Problem",
      proposedSolution: "Solution",
      myContribution: "Lead",
      teamType: "Individual",
      challenges: "Scaling",
      statusLabel: "Completed",
      publishStatus: "DRAFT",
      customFields: [
        { id: "1", label: "Client", type: "text", value: "Acme", showPublic: true },
        { id: "2", label: "Notes", type: "long_text", value: "Details", showPublic: true },
        { id: "3", label: "Team Size", type: "number", value: 4, showPublic: true },
        { id: "4", label: "Launch", type: "date", value: "2026-01-15", showPublic: true },
        { id: "5", label: "Docs", type: "url", value: "https://example.com", showPublic: true },
        { id: "6", label: "Open Source", type: "boolean", value: true, showPublic: true },
        { id: "7", label: "Tier", type: "select", value: "Pro", options: ["Free", "Pro"], showPublic: true },
        { id: "8", label: "Tags", type: "multi_select", value: ["AI", "Cloud"], options: ["AI", "Cloud"], showPublic: true },
        { id: "9", label: "Diagram", type: "image", value: "https://cdn.example.com/a.png", showPublic: true },
        { id: "10", label: "Spec", type: "file", value: "https://cdn.example.com/spec.pdf", showPublic: true },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("rejects mismatched password confirmation", () => {
    const res = changePasswordSchema.safeParse({
      currentPassword: "OldPassword!123",
      newPassword: "NewStrongPassword!123",
      confirmPassword: "DifferentPassword!123",
    });
    expect(res.success).toBe(false);
  });

  it("validates custom sections", () => {
    const res = customSectionSchema.safeParse({
      title: "Open Source Contributions",
      layout: "cards",
      publishStatus: "PUBLISHED",
      fieldDefinitions: [
        { id: "f1", key: "repo_url", label: "Repository URL", type: "url", required: true },
      ],
    });
    expect(res.success).toBe(true);
  });
});

describe("Media Validation & Structured Content JSON Files", () => {
  it("validates allowed MIME types and file sizes", () => {
    expect(validateUploadFile("image/png", 1024)).toBeNull();
    expect(validateUploadFile("application/pdf", 500000)).toBeNull();
    expect(validateUploadFile("text/html", 100)).not.toBeNull();
    expect(validateUploadFile("application/javascript", 100)).not.toBeNull();
    expect(validateUploadFile("image/jpeg", 20 * 1024 * 1024)).not.toBeNull();
    expect(sanitizeFilename("../../evil<script>.png")).not.toContain("<");
  });

  it("contains all 11 valid structured JSON content files", () => {
    const requiredFiles = [
      "profile.json",
      "hero.json",
      "projects.json",
      "experience.json",
      "education.json",
      "skills.json",
      "certifications.json",
      "achievements.json",
      "research.json",
      "custom-sections.json",
      "navigation.json",
    ];

    for (const file of requiredFiles) {
      const full = path.join(process.cwd(), "content", file);
      expect(fs.existsSync(full)).toBe(true);
      const parsed = JSON.parse(fs.readFileSync(full, "utf-8"));
      expect(parsed).toBeDefined();
    }
  });

  it("preserves all existing portfolio data in fallback", () => {
    const data = getFallbackPortfolioData();
    expect(data.profile.name).toBe("Sandeep");
    expect(data.projects.length).toBeGreaterThan(0);
    expect(data.experiences.length).toBeGreaterThan(0);
    expect(data.education.length).toBeGreaterThan(0);
    expect(data.certifications.length).toBeGreaterThan(0);
    expect(data.achievements.length).toBeGreaterThan(0);
    expect(data.research.length).toBeGreaterThan(0);
  });
});
