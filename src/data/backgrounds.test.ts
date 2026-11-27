import { describe, expect, it } from "vitest";
import { BACKGROUNDS } from "./backgrounds";
import { DND_EQUIPMENT_CATALOG } from "../utils/dndMath";

describe("2014 backgrounds and equipment", () => {
  it("has complete background data", () => {
    for (const background of BACKGROUNDS) {
      expect(background.skills).toHaveLength(2);
      expect(background.equipment.length, background.name).toBeGreaterThanOrEqual(4);
      expect(background.featureName).toBeTruthy();
      expect(background.featureDesc).toBeTruthy();
    }
  });

  it("contains the basic weapons required by class starter kits", () => {
    const simpleMelee = DND_EQUIPMENT_CATALOG.weapons_simple_melee.map(item => item.name);
    const simpleRanged = DND_EQUIPMENT_CATALOG.weapons_simple_ranged.map(item => item.name);
    expect(simpleMelee).toContain("Javelin");
    expect(simpleRanged).toContain("Besta leve");
  });
});
