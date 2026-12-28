import { CategoryPageContent } from "@/components/category-page-content";
import { fetchAndParseReadme } from "@/hooks/use-readme";
import { categoryDescription } from "@/lib/categories";
import { PR_TEMPLATE } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import { categoryNameToSlug, slugToCategoryName } from "@/lib/slugs";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

interface CategoryPageProps {
  params: Promise<{
    category: string;
  }>;
}

// Category pages depend only on the README, so they are prerendered at build
// time for every known category slug and served statically afterwards.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return PR_TEMPLATE.CATEGORIES.map((category) => ({
    category: categoryNameToSlug(category),
  }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  const categoryName = slugToCategoryName(category);

  return pageMetadata({
    title: categoryName,
    description: categoryDescription(categoryName),
    path: `/categories/${category}`,
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const resolvedParams = await params;
  const categorySlug = resolvedParams.category;
  const categoryName = slugToCategoryName(categorySlug);

  const resources = await fetchAndParseReadme();
  const categoryItems = resources.filter(
    (item) => item.category === categoryName,
  );

  if (categoryItems.length === 0) {
    notFound();
  }

  return (
    <CategoryPageContent
      items={categoryItems}
      categoryName={categoryName}
      categorySlug={categorySlug}
    />
  );
}
