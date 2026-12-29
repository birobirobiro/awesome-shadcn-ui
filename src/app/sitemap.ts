import type { MetadataRoute } from "next";

import { fetchAndParseReadme } from "@/hooks/use-readme";
import { EXCLUDED_CATEGORIES } from "@/lib/categories";
import { SITE_URL } from "@/lib/seo";
import { categoryNameToSlug } from "@/lib/slugs";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const resources = await fetchAndParseReadme();

  const categories = new Set(
    resources
      .filter((item) => !EXCLUDED_CATEGORIES.includes(item.category))
      .map((item) => item.category),
  );

  // No lastmod: the catalog has no reliable modification date, and inventing
  // the build day would make a false claim about each resource.
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/categories` },
    ...[...categories].map((category) => ({
      url: `${SITE_URL}/categories/${categoryNameToSlug(category)}`,
    })),
    ...resources
      .filter((item) => !EXCLUDED_CATEGORIES.includes(item.category))
      .map((item) => ({
        url: `${SITE_URL}/categories/${categoryNameToSlug(item.category)}/${item.id}`,
      })),
  ];
}
