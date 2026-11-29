import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import type { ReactNode } from "react";

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
  handlePageChange?: (pageNumber: number) => void;
  handleItemsPerPageChange: (value: string) => void;
  itemsPerPageOptions: number[];
  /** When present, pages are real links that crawlers can follow. */
  hrefForPage?: (page: number) => string;
}

function getPageNumbers(currentPage: number, totalPages: number) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis", totalPages] as const;
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      "ellipsis",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ] as const;
  }

  return [
    1,
    "ellipsis",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis",
    totalPages,
  ] as const;
}

export function PaginationControls({
  currentPage,
  totalPages,
  itemsPerPage,
  handlePageChange,
  handleItemsPerPageChange,
  itemsPerPageOptions,
  hrefForPage,
}: PaginationControlsProps) {
  const pages = getPageNumbers(currentPage, totalPages);

  const pageControl = (
    page: number,
    label: string,
    children: ReactNode,
    options: { variant?: "ghost" | "outline"; disabled?: boolean } = {},
  ) => {
    const { variant = "ghost", disabled = false } = options;
    const href = hrefForPage?.(page);

    if (disabled) {
      return (
        <Button
          variant="ghost"
          size="icon-sm"
          className="page-button"
          disabled
          aria-label={label}
        >
          {children}
        </Button>
      );
    }

    if (href) {
      return (
        <Button asChild variant={variant} size="icon-sm" className="page-button">
          <a
            href={href}
            aria-label={label}
            aria-current={page === currentPage ? "page" : undefined}
          >
            {children}
          </a>
        </Button>
      );
    }

    return (
      <Button
        variant={variant}
        size="icon-sm"
        className="page-button"
        onClick={() => handlePageChange?.(page)}
        aria-label={label}
        aria-current={page === currentPage ? "page" : undefined}
      >
        {children}
      </Button>
    );
  };

  return (
    <div className="pagination">
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Items per page</span>
        <Select
          value={itemsPerPage.toString()}
          onValueChange={handleItemsPerPageChange}
        >
          <SelectTrigger className="h-9 w-[4.5rem]" aria-label="Items per page">
            <SelectValue placeholder={itemsPerPage} />
          </SelectTrigger>
          <SelectContent align="start">
            <SelectGroup>
              {itemsPerPageOptions.map((number) => (
                <SelectItem key={number} value={number.toString()}>
                  {number}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <span className="sr-only" aria-live="polite">
        Page {currentPage} of {totalPages}
      </span>
      <Pagination className="mx-0 w-auto" aria-label="Resource pages">
        <PaginationContent className="pagination__pages">
          <PaginationItem>
            {pageControl(1, "First page", <ChevronsLeft aria-hidden="true" />, {
              disabled: currentPage === 1,
            })}
          </PaginationItem>
          <PaginationItem>
            {pageControl(
              currentPage - 1,
              "Previous page",
              <ChevronLeft aria-hidden="true" />,
              { disabled: currentPage === 1 },
            )}
          </PaginationItem>
          {pages.map((page, index) => (
            <PaginationItem
              key={page === "ellipsis" ? `ellipsis-${index}` : page}
            >
              {page === "ellipsis" ? (
                <PaginationEllipsis />
              ) : (
                pageControl(
                  page,
                  `Page ${page}`,
                  page,
                  { variant: page === currentPage ? "outline" : "ghost" },
                )
              )}
            </PaginationItem>
          ))}
          <PaginationItem>
            {pageControl(
              currentPage + 1,
              "Next page",
              <ChevronRight aria-hidden="true" />,
              { disabled: currentPage === totalPages },
            )}
          </PaginationItem>
          <PaginationItem>
            {pageControl(
              totalPages,
              "Last page",
              <ChevronsRight aria-hidden="true" />,
              { disabled: currentPage === totalPages },
            )}
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
