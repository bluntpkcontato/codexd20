import { describe, expect, it } from "vitest";
import { getClassStarterKit } from "./startingEquipment";

describe("official starting equipment", () => {
  it("includes the often-missed ammunition, thrown weapons, packs and daggers", () => {
    const barbarianKit = getClassStarterKit("Bárbaro").map(item => item.name);
    expect(barbarianKit).toContain("Machado Grande (Dano 1d12)");
    expect(barbarianKit).toContain("Azagaias (x4) (Dano 1d6)");
    expect(getClassStarterKit("Ladino").map(item => item.name)).toContain("Adagas (x2) (Dano 1d4)");
    expect(getClassStarterKit("Patrulheiro").map(item => item.name)).toContain("Arco Longo (20 flechas)");
    expect(getClassStarterKit("Clérigo").map(item => item.name)).toContain("Pacote de Sacerdote");
  });

  it("has a valid complete starter kit for every supported class", () => {
    for (const className of ["Bárbaro", "Bardo", "Clérigo", "Druida", "Guerreiro", "Monge", "Paladino", "Patrulheiro", "Ladino", "Mago", "Feiticeiro", "Bruxo", "Artífice"]) {
      expect(getClassStarterKit(className).length, className).toBeGreaterThanOrEqual(3);
    }
  });
});
