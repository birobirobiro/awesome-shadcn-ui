"use client";

import { CategoryIcon } from "@/components/category-icon";

import { ItemGrid, SPONSOR_INTERVAL } from "@/components/item-grid";
import { PageHeader } from "@/components/layout/page-header";
import { PaginationControls } from "@/components/pagination-controls";
import { CatalogLayout } from "@/components/layout/catalog-layout";
import { ResultsSummary } from "@/components/results-summary";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { useBookmarks } from "@/hooks/use-bookmark";
import { useDebounce } from "@/hooks/use-debounce";
import { type Resource } from "@/hooks/use-readme";
import {
  pageFromSearch,
  pageHref,
  updateUrl,
  useUrlSearch,
} from "@/hooks/use-url-page";
import { categoryDescription } from "@/lib/categories";
import { Search } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

const ITEMS_PER_PAGE_OPTIONS = [20, 40, 60, 80];

function itemSlotsFor(itemsPerPage: number) {
  const sponsorsPerPage = Math.ceil(itemsPerPage / (SPONSOR_INTERVAL + 1));
  return itemsPerPage - sponsorsPerPage;
}

interface CategoryPageContentProps {
  items: Resource[];
  categoryName: string;
  categorySlug: string;
}

export function CategoryPageContent({
  items,
  categoryName,
  categorySlug,
}: CategoryPageContentProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState(ITEMS_PER_PAGE_OPTIONS[1]);
  const filterSnapshot = useUrlSearch();
  const currentPage = pageFromSearch(filterSnapshot);
  const hrefForPage = useCallback(
    (page: number) =>
      pageHref(`/categories/${categorySlug}`, filterSnapshot, page),
    [categorySlug, filterSnapshot],
  );
  const {
    bookmarkedItems,
    toggleBookmark,
    isLoading: isBookmarkLoading,
  } = useBookmarks();

  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const filteredItems = useMemo(() => {
    if (!debouncedSearchQuery) return items;

    return items.filter(
      (item) =>
        item.name?.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
        item.description
          ?.toLowerCase()
          .includes(debouncedSearchQuery.toLowerCase()),
    );
  }, [debouncedSearchQuery, items]);

  const itemsPerPageActual = itemSlotsFor(itemsPerPage);
  const totalPages = Math.max(
    1,
    Math.ceil(filteredItems.length / itemsPerPageActual),
  );
  const safePage = Math.min(currentPage, totalPages);
  const indexOfLastItem = safePage * itemsPerPageActual;
  const indexOfFirstItem = indexOfLastItem - itemsPerPageActual;
  const currentItems = filteredItems.slice(indexOfFirstItem, indexOfLastItem);

  const handleItemsPerPageChange = useCallback((value: string) => {
    setItemsPerPage(Number(value));
    updateUrl((params) => params.delete("page"));
  }, []);

  const handleSearchQueryChange = useCallback((query: string) => {
    setSearchQuery(query);
    updateUrl((params) => params.delete("page"));
  }, []);

  return (
    <CatalogLayout>
      <PageHeader
        title={categoryName}
        icon={<CategoryIcon category={categoryName} />}
        description={categoryDescription(categoryName)}
        breadcrumbs={[
          { label: "Categories", href: "/categories" },
          { label: categoryName, href: `/categories/${categorySlug}` },
        ]}
        actions={
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              {items.length} {items.length === 1 ? "resource" : "resources"} in
              this category
            </p>
            <InputGroup className="catalog-search catalog-search--page w-full sm:max-w-sm">
              <InputGroupInput
                type="search"
                placeholder="Search this category…"
                value={searchQuery}
                onChange={(event) =>
                  handleSearchQueryChange(event.target.value)
                }
                aria-label={`Search ${categoryName}`}
                className="w-full"
              />
              <InputGroupAddon>
                <Search aria-hidden="true" />
              </InputGroupAddon>
            </InputGroup>
          </div>
        }
      />

      <div className="catalog-results">
        <ItemGrid
          items={currentItems}
          bookmarkedItems={bookmarkedItems}
          onBookmark={toggleBookmark}
          isBookmarkLoading={isBookmarkLoading}
          startIndex={indexOfFirstItem}
          pageSize={totalPages > 1 ? itemsPerPage : undefined}
          isLastPage={safePage === totalPages}
        />
      </div>

      {filteredItems.length === 0 && debouncedSearchQuery && (
        <div className="mt-4">
          <Button variant="outline" onClick={() => handleSearchQueryChange("")}>
            Clear search
          </Button>
        </div>
      )}

      {filteredItems.length > 0 && (
        <PaginationControls
          currentPage={safePage}
          totalPages={totalPages}
          itemsPerPage={itemsPerPage}
          handleItemsPerPageChange={handleItemsPerPageChange}
          itemsPerPageOptions={ITEMS_PER_PAGE_OPTIONS}
          hrefForPage={hrefForPage}
        />
      )}

      <ResultsSummary
        startIndex={indexOfFirstItem}
        visibleCount={currentItems.length}
        total={filteredItems.length}
        label={categoryName}
      />
    </CatalogLayout>
  );
}
