import { StateMessage } from "@/components/layout/state-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <StateMessage
      icon={
        <span className="font-mono text-lg font-medium tracking-[-0.04em]">
          404
        </span>
      }
      title="Page not found"
      description="Search the catalog for the resource you came for."
    >
      <form
        role="search"
        aria-label="Resource catalog"
        action="/"
        method="get"
        className="flex w-full max-w-md flex-col gap-2 sm:flex-row"
      >
        <label htmlFor="not-found-search" className="sr-only">
          Search resources
        </label>
        <Input
          id="not-found-search"
          type="search"
          name="q"
          placeholder="Search resources…"
          className="h-11 min-w-0"
          required
        />
        <Button type="submit" className="h-11">
          Search
        </Button>
      </form>
      <Link
        href="/categories"
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium hover:underline"
      >
        Browse categories <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </StateMessage>
  );
}
