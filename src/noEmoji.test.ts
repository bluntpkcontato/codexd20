import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

const SOURCE_ROOT = join(process.cwd(), "src");
const SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".json"]);
const EMOJI_PATTERN = /[\u2600-\u27BF]|\p{Extended_Pictographic}|\uFE0F|\u200D/gu;

function collectSourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) return collectSourceFiles(path);
    return SOURCE_EXTENSIONS.has(extname(path)) ? [path] : [];
  });
}

describe("product visual language", () => {
  it("does not contain emoji glyphs in application source or data", () => {
    const violations = collectSourceFiles(SOURCE_ROOT).flatMap((file) => {
      const lines = readFileSync(file, "utf8").split(/\r?\n/);
      return lines.flatMap((line, index) =>
        line.match(EMOJI_PATTERN)
          ? [`${relative(process.cwd(), file)}:${index + 1}`]
          : []
      );
    });

    expect(violations, `Emoji usage found in:\n${violations.join("\n")}`).toEqual([]);
  });
});
