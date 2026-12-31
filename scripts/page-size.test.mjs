// Node 22.18+ / 24: node --test scripts/page-size.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as url from "../src/hooks/use-url-page.ts";

function sizeOnPage(search, fallback) {
  function List() {
    const [size] = url.usePageSize(search, fallback);
    return String(size);
  }
  return renderToStaticMarkup(createElement(List));
}

test("a new page restores the selected size, including on bookmarks", () => {
  for (const [path, fallback] of [
    ["/", 40],
    ["/categories/registries", 40],
    ["/bookmarks", 20],
  ]) {
    for (const size of [20, 40, 60, 80]) {
      const link = url.pageHref(path, `?size=${size}&q=ui`, 2);
      const { search } = new URL(link, "https://example.org");
      assert.equal(url.pageFromSearch(search), 2);
      assert.equal(sizeOnPage(search, fallback), String(size));
    }
  }
});

test("links without a supported size keep the page's own default", () => {
  for (const search of ["", "?size=0", "?size=21", "?size=20items"]) {
    assert.equal(sizeOnPage(search, 40), "40");
    assert.equal(sizeOnPage(search, 20), "20");
  }
});
