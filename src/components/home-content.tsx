"use client";

import ItemList from "@/components/items-list";
import { type Resource } from "@/hooks/use-readme";

interface Category {
  title: string;
  items: Resource[];
}

interface HomeContentProps {
  categories: Category[];
  items: Resource[];
}

export function HomeContent({ categories, items }: HomeContentProps) {
  return (
    <>
      <h1 className="sr-only">Curated shadcn/ui resources</h1>
      <ItemList items={items} categories={categories} />
    </>
  );
}
