import { describe, expect, it } from "vitest";
import { CLASS_PROGRESSIONS, getClassFeaturesAtLevel, getSubclassFeatureLevels } from "./classProgression";

describe("progressão de classes D&D 5e 2014", () => {
  it("concede Surto de Ação no nível 2 e Arquétipo Marcial apenas no nível 3", () => {
    expect(getClassFeaturesAtLevel("Guerreiro", 2).map(feature => feature.name)).toContain("Surto de Ação (1 uso)");
    expect(getClassFeaturesAtLevel("Guerreiro", 2).some(feature => feature.subclass)).toBe(false);
    expect(getClassFeaturesAtLevel("Guerreiro", 3).some(feature => feature.subclass)).toBe(true);
  });

  it("mantém os níveis de subclasse das classes básicas", () => {
    expect(getSubclassFeatureLevels("Clérigo")[0]).toBe(1);
    expect(getSubclassFeatureLevels("Feiticeiro")[0]).toBe(1);
    expect(getSubclassFeatureLevels("Bruxo")[0]).toBe(1);
    expect(getSubclassFeatureLevels("Druida")[0]).toBe(2);
    expect(getSubclassFeatureLevels("Mago")[0]).toBe(2);
    expect(getSubclassFeatureLevels("Guerreiro")[0]).toBe(3);
  });

  it("possui progressão para todas as classes disponíveis", () => {
    expect(Object.keys(CLASS_PROGRESSIONS).sort()).toEqual([
      "artifice", "barbaro", "bardo", "bruxo", "clerigo", "druida", "feiticeiro",
      "guerreiro", "ladino", "mago", "monge", "paladino", "patrulheiro",
    ]);
  });
});
