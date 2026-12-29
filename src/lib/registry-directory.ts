import { GITHUB_CONFIG } from "@/lib/config";

/** Official shadcn/ui community registry directory, kept by the shadcn team. */
const REGISTRY_DIRECTORY_URL = `https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/directory.json`;

export const REGISTRY_CATEGORY = "Registries";

export interface RegistryDirectoryEntry {
  name: string;
  homepage: string;
  url: string;
  description: string;
  author?: string;
  logo?: string;
}

/** Name key used to compare a directory entry with an entry in the README. */
export function normalizeRegistryKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/^@/, "")
    .replace(/[^a-z0-9]/g, "");
}

/** Hostname used to compare a directory entry with an entry in the README. */
export function registryDomain(value: string): string | null {
  try {
    const host = new URL(value).hostname.toLowerCase().replace(/^www\./, "");
    return host || null;
  } catch {
    return null;
  }
}

/**
 * Loads the official registry directory. A failure never breaks the catalog:
 * the README remains the source of truth and the directory is supplemental.
 */
export async function fetchRegistryDirectory(): Promise<
  RegistryDirectoryEntry[]
> {
  try {
    const response = await fetch(REGISTRY_DIRECTORY_URL, {
      headers: {
        Accept: "application/json",
        "User-Agent": GITHUB_CONFIG.API_HEADERS["User-Agent"],
      },
      // Build-time prerenders must bypass the restored `.next/cache` entry;
      // browser consumers (`/bookmarks`) keep the existing HTTP caching.
      ...(typeof window === "undefined"
        ? { cache: "no-store" as const }
        : { next: { revalidate: 60 * 60 } }),
    });
    if (!response.ok) return [];

    const data: unknown = await response.json();
    if (!Array.isArray(data)) return [];

    return data.filter(
      (entry): entry is RegistryDirectoryEntry =>
        typeof entry?.name === "string" &&
        typeof entry?.homepage === "string" &&
        typeof entry?.description === "string",
    );
  } catch {
    return [];
  }
}

/**
 * Returns directory entries missing from the README, matching by normalized
 * name or by destination domain so the same resource never appears twice.
 */
export function registriesNotInList(
  entries: RegistryDirectoryEntry[],
  resources: ReadonlyArray<{ name: string; url: string }>,
): RegistryDirectoryEntry[] {
  const listedNames = new Set(
    resources.map((resource) => normalizeRegistryKey(resource.name)),
  );
  const listedDomains = new Set(
    resources
      .map((resource) => registryDomain(resource.url))
      .filter((domain): domain is string => domain !== null),
  );

  const seenNames = new Set<string>();
  const seenDomains = new Set<string>();

  return entries.filter((entry) => {
    const name = normalizeRegistryKey(entry.name);
    const domain = registryDomain(entry.homepage);
    if (!name || !domain) return false;
    if (listedNames.has(name) || listedDomains.has(domain)) return false;
    if (seenNames.has(name) || seenDomains.has(domain)) return false;

    seenNames.add(name);
    seenDomains.add(domain);
    return true;
  });
}
