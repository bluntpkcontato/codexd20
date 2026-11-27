import { describe, expect, it } from "vitest";
import classes from "../classes_pt.json";
import { getClassLore, getClassPresentation } from "./classes";

describe("class lore coverage", () => {
  it.each(classes.map(item => [item.name]))(
    "provides complete lore and presentation for %s",
    className => {
      const lore = getClassLore(className);
      const presentation = getClassPresentation(className);

      expect(lore).not.toBeNull();
      expect(lore?.introduction.length).toBeGreaterThan(30);
      expect(lore?.identity.length).toBeGreaterThan(80);
      expect(lore?.gameplayFantasy.length).toBeGreaterThan(80);
      expect(lore?.characterIdeas).toHaveLength(3);
      expect(lore?.playerQuestion.length).toBeGreaterThan(20);

      expect(presentation).not.toBeNull();
      expect(presentation?.summary.length).toBeGreaterThan(30);
      expect(presentation?.recommendedFor.length).toBeGreaterThan(30);
      expect(presentation?.savingThrows).toHaveLength(2);
    }
  );
});
