import { describe, expect, it } from "vitest";
import { calculateInitiative, calculateRaceSpeed } from "./combat";

describe("racial combat rules", () => {
  it("adds the Harengon proficiency bonus to initiative", () => {
    expect(calculateInitiative({ race: "Harengon (Harengon Saltador)", level: 1, stats: { DES: 14 } })).toBe(4);
    expect(calculateInitiative({ race: "Harengon (Harengon Saltador)", level: 5, stats: { DES: 14 } })).toBe(5);
  });

  it("uses the racial walking speed for forest elves and centaurs", () => {
    expect(calculateRaceSpeed("Elfo (Elfo da Floresta)")).toBe(10.5);
    expect(calculateRaceSpeed("Centauro (Centauro Selvagem)")).toBe(12);
  });
});
