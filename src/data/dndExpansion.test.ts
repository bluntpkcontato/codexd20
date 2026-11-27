import { describe, expect, it } from "vitest";
import expansion from "./dnd_expansion.json";
import { RACE_DETAILS_ENRICHMENT } from "./lore/races";
import { getMordenkainenSubraces } from "./mordenkainen";

describe("D&D expansion data integrity", () => {
  it("has a valid lineage entry for every selectable race", () => {
    const races = expansion.RACES as Array<{ id: string; name: string }>;
    const subraces = expansion.SUBRACES as Record<string, Array<any>>;

    expect(new Set(races.map(race => race.id)).size).toBe(races.length);
    for (const race of races) {
      expect(subraces[race.name], `${race.name} sem variante racial`).toBeDefined();
      expect(subraces[race.name].length, `${race.name} sem opção selecionável`).toBeGreaterThan(0);
      for (const lineage of subraces[race.name]) {
        expect(lineage.id).toBeTruthy();
        expect(lineage.name).toBeTruthy();
        expect(lineage.desc).toBeTruthy();
        expect(Array.isArray(lineage.traits)).toBe(true);
        expect(lineage.traits.length).toBeGreaterThan(0);
      }
    }
  });

  it("has unique lineage ids and valid flexible ability choices", () => {
    const lineages = Object.values(expansion.SUBRACES).flat() as Array<any>;
    expect(new Set(lineages.map(lineage => lineage.id)).size).toBe(lineages.length);

    for (const lineage of lineages.filter(item => item.choice)) {
      expect(lineage.choice.options.length).toBeGreaterThanOrEqual(lineage.choice.count);
      expect(lineage.choice.bonuses?.length ?? lineage.choice.count).toBe(lineage.choice.count);
    }
  });

  it("uses Mordenkainen's flexible ability rule for updated lineages", () => {
    const subraces = getMordenkainenSubraces(expansion.SUBRACES as Record<string, Array<any>>);
    for (const [race, lineageId] of [["Orc", "orc_padrao"], ["Kobold", "kobold_padrao"], ["Aasimar", "aasimar_protetor"], ["Golias", "golias_padrao"]]) {
      const lineage = subraces[race].find(item => item.id === lineageId);
      expect(lineage.bonus).toEqual({});
      expect(lineage.choice).toMatchObject({ count: 2, bonuses: [2, 1], distinct: true });
    }
  });

  it("has subclass choices for every core class", () => {
    const expected = [
      "Bárbaro", "Bardo", "Clérigo", "Druida", "Guerreiro", "Ladino",
      "Mago", "Feiticeiro", "Bruxo", "Monge", "Paladino", "Patrulheiro",
    ];
    const subclasses = expansion.SUBCLASSES as Record<string, Array<any>>;

    for (const className of expected) {
      expect(subclasses[className], `${className} sem subclasses`).toBeDefined();
      expect(subclasses[className].length).toBeGreaterThan(0);
    }
  });

  it("keeps core racial traits on the base race instead of hiding them in subraces", () => {
    const traitsFor = (raceName: string) =>
      RACE_DETAILS_ENRICHMENT[raceName].traits.map(trait => trait.name);

    expect(traitsFor("Elfo")).toContain("Visão no Escuro");
    expect(traitsFor("Anão")).toContain("Proficiência com Ferramentas");
    expect(traitsFor("Anão")).toContain("Especialização em Rochas");
    expect(traitsFor("Golias")).toContain("Nascido nas Montanhas");
    expect(traitsFor("Orc")).toContain("Visão no Escuro");
    expect(traitsFor("Meio-Elfo")).toContain("Visão no Escuro");
    expect(traitsFor("Tiefling")).toContain("Visão no Escuro");
    expect(traitsFor("Meio-Orc")).toContain("Visão no Escuro");
    expect(traitsFor("Meio-Orc")).toContain("Ameaçador");
  });

  it("provides a meaningful base-trait set for every selectable race", () => {
    const races = expansion.RACES as Array<{ name: string }>;

    for (const race of races) {
      const traits = RACE_DETAILS_ENRICHMENT[race.name]?.traits ?? [];
      const minimumTraits = ["Humano", "Hobgoblin"].includes(race.name) ? 0 : 3;
      expect(traits.length, `${race.name} possui poucos traços raciais base`).toBeGreaterThanOrEqual(minimumTraits);
    }
  });

  it("keeps beta-audited subrace traits and Mordenkainen flexible ability rules", () => {
    const subraces = expansion.SUBRACES as Record<string, Array<any>>;
    const getLineage = (raceName: string, lineageId: string) =>
      subraces[raceName].find(lineage => lineage.id === lineageId);
    const expectFlexibleMordenkainen = (lineage: any) => {
      expect(lineage.bonus || {}).toEqual({});
      expect(lineage.choice).toMatchObject({
        count: 2,
        bonuses: [2, 1],
        distinct: true,
        options: ["FOR", "DES", "CON", "INT", "SAB", "CAR"],
      });
    };

    const highElf = getLineage("Elfo", "alto_elfo");
    const drow = getLineage("Elfo", "drow");
    const seaElf = getLineage("Elfo", "elfo_marinho");
    const duergar = getLineage("Anão", "anao_duergar");
    const svirfneblin = getLineage("Gnomo", "gnomo_profundezas");

    expect(highElf.traits).toContain("Idioma Adicional");
    expect(drow.traits).toContain("Treinamento Drow com Armas");
    expect(seaElf.traits).toContain("Criança do Mar (Respiração aquática, natação 9m e resistência a dano gélido)");

    expectFlexibleMordenkainen(seaElf);
    expectFlexibleMordenkainen(duergar);
    expectFlexibleMordenkainen(svirfneblin);
  });
});
