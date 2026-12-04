"use client";
/** Navigate to a site path. Works on the real site and inside the portable preview copy. */
export function go(path: string) {
  const base = (window as unknown as { __previewBase?: string }).__previewBase;
  if (!base) {
    location.href = path;
    return;
  }
  const u = new URL(path, "http://x");
  let p = u.pathname.replace(/^\//, "");
  if (p === "" || p.endsWith("/")) p += "index.html";
  location.href = base + p + u.search + u.hash;
}
