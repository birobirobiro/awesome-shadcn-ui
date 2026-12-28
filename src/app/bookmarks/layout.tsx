import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SITE_URL } from "@/lib/seo";

// Bookmarks live in the browser, so search engines should not index them.
export const metadata: Metadata = {
  title: "Bookmarks",
  description: "Your saved shadcn/ui resources, stored in this browser.",
  robots: { index: false, follow: true },
  alternates: { canonical: `${SITE_URL}/bookmarks` },
};

export default function BookmarksLayout({ children }: { children: ReactNode }) {
  return children;
}
