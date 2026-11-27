import { describe, expect, it } from "vitest";
import { generateRandomCharacterPayload } from "./characterBuilder";
import { calculateArmorClass } from "./combat";

const primaryAbilityByClass: Record<string, string> = {
  Guerreiro: "FOR",
  Bárbaro: "FOR",
  Paladino: "FOR",
  Patrulheiro: "DES",
  Ladino: "DES",
  Mago: "INT",
  Clérigo: "SAB",
  Bardo: "CAR",
};

describe("generateRandomCharacterPayload", () => {
  it("always creates a playable level-one character", () => {
    for (let index = 0; index < 100; index += 1) {
      const character = generateRandomCharacterPayload("test-user");
      const primaryAbility = primaryAbilityByClass[character.char_class];
      const constitutionModifier = Math.floor((character.stats.CON - 10) / 2);

      expect(character.level).toBe(1);
      expect(character.stats[primaryAbility]).toBeGreaterThanOrEqual(15);
      expect(character.max_hp).toBeGreaterThanOrEqual(6 + constitutionModifier);
      expect(character.current_hp).toBe(character.max_hp);
      expect(character.skills.length).toBeGreaterThanOrEqual(2);
      expect(character.inventory.length).toBeGreaterThanOrEqual(3);
      expect(calculateArmorClass(character, character.inventory)).toBeGreaterThanOrEqual(11);
    }
  });

  it("keeps race and class aliases aligned for persistence", () => {
    const character = generateRandomCharacterPayload("test-user");

    expect(character.race_name).toBe(character.race);
    expect(character.class_name).toBe(character.char_class);
  });
});

