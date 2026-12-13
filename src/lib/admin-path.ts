const rawPath = process.env.NEXT_PUBLIC_ADMIN_PATH?.trim() || "/vault-9f4x-cms";

export const ADMIN_BASE_PATH = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;

export function adminHref(subpath = ""): string {
  const cleanBase = ADMIN_BASE_PATH.replace(/\/+$/, "");
  if (!subpath || subpath === "/") return cleanBase;
  const cleanSub = subpath.startsWith("/") ? subpath : `/${subpath}`;
  return `${cleanBase}${cleanSub}`;
}
