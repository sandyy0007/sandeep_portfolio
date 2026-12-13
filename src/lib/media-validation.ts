export const ALLOWED_MEDIA_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "application/pdf",
]);

const MIME_TO_EXTENSIONS: Record<string, string[]> = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "image/gif": [".gif"],
  "image/svg+xml": [".svg"],
  "application/pdf": [".pdf"],
};

export const MAX_MEDIA_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
}

export function validateUploadFile(
  mimeType: string,
  sizeBytes: number,
  filename?: string
): string | null {
  if (!ALLOWED_MEDIA_MIME_TYPES.has(mimeType)) {
    return "Unsupported file type. Allowed: JPEG, PNG, WebP, GIF, SVG, and PDF.";
  }
  if (sizeBytes <= 0 || sizeBytes > MAX_MEDIA_SIZE_BYTES) {
    return "File size must be between 1 byte and 10 MB.";
  }
  if (filename) {
    const lower = filename.toLowerCase();
    const allowedExts = MIME_TO_EXTENSIONS[mimeType] || [];
    if (!allowedExts.some((ext) => lower.endsWith(ext))) {
      return `File extension does not match MIME type (${mimeType}).`;
    }
  }
  return null;
}

export function validateUploadContent(
  buffer: Buffer,
  mimeType: string
): string | null {
  if (buffer.length === 0) return "Empty file is not allowed.";

  if (mimeType === "image/png") {
    const isPng =
      buffer.length >= 4 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47;
    return isPng ? null : "Invalid PNG file signature.";
  }

  if (mimeType === "image/jpeg") {
    const isJpg =
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff;
    return isJpg ? null : "Invalid JPEG file signature.";
  }

  if (mimeType === "image/gif") {
    const header = buffer.subarray(0, 6).toString("ascii");
    return header === "GIF87a" || header === "GIF89a"
      ? null
      : "Invalid GIF file signature.";
  }

  if (mimeType === "image/webp") {
    const riff = buffer.subarray(0, 4).toString("ascii");
    const webp = buffer.subarray(8, 12).toString("ascii");
    return riff === "RIFF" && webp === "WEBP"
      ? null
      : "Invalid WebP file signature.";
  }

  if (mimeType === "application/pdf") {
    const header = buffer.subarray(0, 5).toString("ascii");
    return header === "%PDF-" ? null : "Invalid PDF file signature.";
  }

  if (mimeType === "image/svg+xml") {
    const text = buffer.toString("utf-8").toLowerCase();
    if (!text.includes("<svg")) {
      return "Invalid SVG file.";
    }
    if (
      text.includes("<script") ||
      text.includes("<foreignobject") ||
      /on[a-z]+\s*=/.test(text) ||
      text.includes("javascript:")
    ) {
      return "Unsafe SVG content detected (scripts and event handlers are blocked).";
    }
    return null;
  }

  return "Unsupported file content.";
}
