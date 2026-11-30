import { ItemPageContent } from "@/components/item-page-content";
import { fetchAndParseReadme } from "@/hooks/use-readme";
import { pageMetadata, SITE_URL } from "@/lib/seo";
import { categoryNameToSlug, slugToCategoryName } from "@/lib/slugs";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

interface ItemPageProps {
  params: Promise<{
    category: string;
    id: string;
  }>;
}

// Item pages depend only on the README, so they are prerendered at build time
// for every category and item id and served statically afterwards.
export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams() {
  const resources = await fetchAndParseReadme();

  return resources.map((resource) => ({
    category: categoryNameToSlug(resource.category),
    id: resource.id,
  }));
}

export async function generateMetadata({
  params,
}: ItemPageProps): Promise<Metadata> {
  const { category, id } = await params;
  const resources = await fetchAndParseReadme();
  const item = resources.find((resource) => resource.id === id);

  if (!item || categoryNameToSlug(item.category) !== category) {
    return {
      title: "Resource not found",
      robots: { index: false },
      alternates: {
        canonical: `${SITE_URL}/categories/${category}/${id}`,
      },
    };
  }

  return pageMetadata({
    title: item.name,
    description: item.description,
    path: `/categories/${category}/${id}`,
  });
}

export default async function ItemPage({ params }: ItemPageProps) {
  const resolvedParams = await params;
  const categorySlug = resolvedParams.category;
  const categoryName = slugToCategoryName(categorySlug);
  const itemId = resolvedParams.id;

  // Fetch data server-side - no loading state flash
  const resources = await fetchAndParseReadme();
  const item = resources.find((resource) => resource.id === itemId);

  if (!item || categoryNameToSlug(item.category) !== categorySlug) {
    notFound();
  }

  const relatedItems = resources
    .filter(
      (resource) =>
        resource.category === item.category && resource.id !== item.id,
    )
    .slice(0, 6);

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Categories",
        item: `${SITE_URL}/categories`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: item.category,
        item: `${SITE_URL}/categories/${categorySlug}`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: item.name,
        item: `${SITE_URL}/categories/${categorySlug}/${item.id}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <ItemPageContent
        item={item}
        relatedItems={relatedItems}
        categorySlug={categorySlug}
        categoryName={categoryName}
      />
    </>
  );
}
