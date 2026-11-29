import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Lê um arquivo do repositório local apenas para a prévia de desenvolvimento. */
export async function readLocalRepositoryFile(path: string): Promise<string> {
  return readFile(join(process.cwd(), path), "utf8");
}
