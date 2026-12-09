"use client";

import { isValid, parseISO } from "date-fns";
import { useCallback, useMemo, useState } from "react";

import { CatalogLayout } from "@/components/layout/catalog-layout";
import { ResultsSummary } from "@/components/results-summary";

import { SortOption } from "@/components/sort";
import { useBookmarks } from "@/hooks/use-bookmark";
import { useDebounce } from "@/hooks/use-debounce";
import { Resource } from "@/hooks/use-readme";
import {
  pageFromSearch,
  pageHref,
  updateUrl,
  useUrlSearch,
} from "@/hooks/use-url-page";
import { ItemGrid, SPONSOR_INTERVAL } from "./item-grid";
import { PaginationControls } from "./pagination-controls";
import { SearchFilterControls } from "./search-filter-controls";

const ITEMS_PER_PAGE_OPTIONS = [20, 40, 60, 80];

// Each page renders `itemsPerPage` cards total. Sponsors appear at item index
// 0, SPONSOR_INTERVAL, 2*SPONSOR_INTERVAL, ... so each full block of
// SPONSOR_INTERVAL+1 slots contains 1 sponsor + SPONSOR_INTERVAL items.
function itemSlotsFor(itemsPerPage: number) {
  const sponsorsPerPage = Math.ceil(itemsPerPage / (SPONSOR_INTERVAL + 1));
  return itemsPerPage - sponsorsPerPage;
}

interface Category {
  title: string;
  items: Resource[];
}

interface ItemListProps {
  items: Resource[];
  categories: Category[];
}

export default function ItemList({
  items: initialItems,
  categories,
}: ItemListProps) {
  const [itemsPerPage, setItemsPerPage] = useState(ITEMS_PER_PAGE_OPTIONS[1]);
  const filterSnapshot = useUrlSearch();
  const params = useMemo(
    () => new URLSearchParams(filterSnapshot),
    [filterSnapshot],
  );
  const currentPage = pageFromSearch(filterSnapshot);
  const hrefForPage = useCallback(
    (page: number) => pageHref("/", filterSnapshot, page),
    [filterSnapshot],
  );
  const searchQuery = params.get("q") ?? "";
  const selectedCategories = useMemo(
    () =>
      params
        .getAll("category")
        .filter((value) =>
          categories.some((category) => category.title === value),
        ),
    [params, categories],
  );
  const requestedSort = params.get("sort");
  const sortOption: SortOption = [
    "date-desc",
    "date-asc",
    "name-asc",
    "name-desc",
    "stars-desc",
  ].includes(requestedSort ?? "")
    ? (requestedSort as SortOption)
    : "date-desc";

  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const {
    bookmarkedItems,
    toggleBookmark,
    isLoading: isBookmarkLoading,
  } = useBookmarks();

  const searchMatchedItems = useMemo(() => {
    const query = debouncedSearchQuery.trim().toLowerCase();
    return initialItems.filter(
      (item) =>
        !query ||
        item.name?.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query),
    );
  }, [initialItems, debouncedSearchQuery]);

  const categoryOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of searchMatchedItems) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return categories.map((category) => ({
      label: category.title,
      value: category.title,
      count: counts.get(category.title) ?? 0,
    }));
  }, [categories, searchMatchedItems]);

  const sortItems = useCallback(
    (items: Resource[]): Resource[] => {
      return [...items].sort((a, b) => {
        const [field, direction] = sortOption.split("-") as [
          "date" | "name" | "stars",
          "asc" | "desc",
        ];

        if (field === "stars") {
          // Resources without a GitHub repo have no star count and sort last
          const starsA = a.stars ?? -1;
          const starsB = b.stars ?? -1;
          if (starsA !== starsB) {
            return direction === "asc" ? starsA - starsB : starsB - starsA;
          }
          return (a.name?.toLowerCase() || "").localeCompare(
            b.name?.toLowerCase() || "",
          );
        }

        if (field === "name") {
          const nameA = a.name?.toLowerCase() || "";
          const nameB = b.name?.toLowerCase() || "";
          const result = nameA.localeCompare(nameB);
          return direction === "asc" ? result : -result;
        }

        const dateA =
          a.date && a.date !== "Unknown" ? parseISO(a.date) : new Date(0);
        const dateB =
          b.date && b.date !== "Unknown" ? parseISO(b.date) : new Date(0);

        if (!isValid(dateA) && !isValid(dateB)) return 0;
        if (!isValid(dateA)) return direction === "asc" ? -1 : 1;
        if (!isValid(dateB)) return direction === "asc" ? 1 : -1;

        const dateDiff =
          direction === "asc"
            ? dateA.getTime() - dateB.getTime()
            : dateB.getTime() - dateA.getTime();
        if (dateDiff !== 0) return dateDiff;

        return direction === "asc" ? a.order - b.order : b.order - a.order;
      });
    },
    [sortOption],
  );

  const filteredItems = useMemo(() => {
    let filtered = searchMatchedItems;

    if (selectedCategories.length > 0) {
      filtered = filtered.filter((item) =>
        selectedCategories.includes(item.category),
      );
    }

    return sortItems(filtered);
  }, [searchMatchedItems, selectedCategories, sortItems]);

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

  const handleSortChange = useCallback((option: SortOption) => {
    updateUrl((params) => {
      if (option === "date-desc") params.delete("sort");
      else params.set("sort", option);
      params.delete("page");
    });
  }, []);

  const handleSearchQueryChange = useCallback((query: string) => {
    updateUrl((params) => {
      if (query) params.set("q", query);
      else params.delete("q");
      params.delete("page");
    });
  }, []);

  const handleCategoriesChange = useCallback((categories: string[]) => {
    updateUrl((params) => {
      params.delete("category");
      categories.forEach((category) => params.append("category", category));
      params.delete("page");
    });
  }, []);

  return (
    <section
      id="index"
      className="border-t border-border"
      aria-label="Resources"
    >
      <CatalogLayout contentClassName="pt-[clamp(1.25rem,2.5vw,1.5rem)]">
        <SearchFilterControls
          searchQuery={searchQuery}
          setSearchQuery={handleSearchQueryChange}
          categoryOptions={categoryOptions}
          selectedCategories={selectedCategories}
          setSelectedCategories={handleCategoriesChange}
          sortOption={sortOption}
          onValueChange={handleSortChange}
          totalItems={searchMatchedItems.length}
          resultCount={filteredItems.length}
          onClearFilters={() => {
            updateUrl((params) => {
              params.delete("q");
              params.delete("category");
              params.delete("sort");
              params.delete("page");
            });
          }}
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
          label={
            selectedCategories.length > 0
              ? `${selectedCategories.length} categories selected`
              : "All categories"
          }
        />
      </CatalogLayout>
    </section>
  );
}
