import type { Metadata, Viewport } from "next";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#14291f" };
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
