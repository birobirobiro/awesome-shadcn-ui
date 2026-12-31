"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Keeps client components in sync with URL state after static rendering. */
export function subscribeToUrl(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener("catalog-filters", callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener("catalog-filters", callback);
  };
}

export function getUrlSnapshot() {
  return window.location.search;
}

export function getServerUrlSnapshot() {
  return "";
}

export function useUrlSearch() {
  return useSyncExternalStore(
    subscribeToUrl,
    getUrlSnapshot,
    getServerUrlSnapshot,
  );
}

export const ITEMS_PER_PAGE_OPTIONS = [20, 40, 60, 80];

export function usePageSize(search: string, defaultSize: number) {
  const value = new URLSearchParams(search).get("size");
  const size =
    ITEMS_PER_PAGE_OPTIONS.find((option) => String(option) === value) ??
    defaultSize;

  const changeSize = useCallback(
    (next: string) => {
      updateUrl((params) => {
        if (next === String(defaultSize)) params.delete("size");
        else params.set("size", next);
        params.delete("page");
      });
    },
    [defaultSize],
  );

  return [size, changeSize] as const;
}

export function pageFromSearch(search: string) {
  const value = Number.parseInt(new URLSearchParams(search).get("page") ?? "1", 10);
  return Number.isFinite(value) && value > 0 ? value : 1;
}

/** Real links let readers and crawlers reach a numbered page directly. */
export function pageHref(basePath: string, search: string, page: number) {
  const params = new URLSearchParams(search);
  if (page <= 1) params.delete("page");
  else params.set("page", String(page));
  const query = params.toString();
  return `${basePath}${query ? `?${query}` : ""}`;
}

export function updateUrl(
  update: (params: URLSearchParams) => void,
  mode: "replace" | "push" = "replace",
) {
  const url = new URL(window.location.href);
  update(url.searchParams);
  const next = `${url.pathname}${url.search}${url.hash}`;
  if (mode === "push") window.history.pushState(null, "", next);
  else window.history.replaceState(null, "", next);
  window.dispatchEvent(new Event("catalog-filters"));
}
