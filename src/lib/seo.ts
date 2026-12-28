import type { Metadata } from "next";

export const SITE_URL = "https://awesomeshadcn.dev";

interface PageSeoOptions {
  title: string;
  description: string;
  path: string;
}

/** Builds per-route metadata so each page has its own identity when shared. */
export function pageMetadata({
  title,
  description,
  path,
}: PageSeoOptions): Metadata {
  const url = `${SITE_URL}${path}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "en_US",
      url,
      siteName: "awesome-shadcn/ui",
      title,
      description,
      images: [
        {
          url: "/seo.png",
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@birobirobiro",
      creator: "@birobirobiro",
      title,
      description,
      images: ["/seo.png"],
    },
  };
}
