"use client";

import React from "react";
import { Sword } from "lucide-react";

interface CombatAttacksPanelProps {
  inventory: any[];
  stats: any;
  calcMod: (score: number) => number;
  isRaging: boolean;
  profBonus: number;
  roll: (sides: number, modifier: number, label: string, breakdown?: any) => void;
}

export default function CombatAttacksPanel({
  inventory,
  stats,
  calcMod,
  isRaging,
  profBonus,
  roll,
}: CombatAttacksPanelProps) {
  const equippedWeapons = inventory.filter((i) => i.type === "Arma" && i.equipped);

  const formatModifier = (num: number) => {
    return num >= 0 ? `+${num}` : num.toString();
  };

  const fightingStyle = stats?.fightingStyle || "";

  return (
    <div className="rounded-2xl border border-white/5 bg-black/30 p-5 space-y-4">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
          <Sword className="w-3.5 h-3.5 text-red-400" />
          Ataques Disponíveis
        </p>
        {fightingStyle && (
          <span className="text-[9px] bg-amber-500/10 border border-amber-500/30 text-amber-300 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
            Estilo: {fightingStyle}
          </span>
        )}
      </div>

      {equippedWeapons.length === 0 ? (
        <div className="rounded-xl p-4 border border-white/5 text-center text-xs text-gray-500 bg-white/5">
          Nenhuma arma equipada na mochila. Acesse a Mochila para equipar uma.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {equippedWeapons.map((weapon, idx) => {
            const weaponNameLower = (weapon.name || "").toLowerCase();
            const weaponDescLower = (weapon.desc || weapon.properties || "").toLowerCase();
            
            const isRanged =
              weaponNameLower.includes("arco") ||
              weaponNameLower.includes("besta") ||
              weaponNameLower.includes("zarabatana") ||
              weaponNameLower.includes("fronda") ||
              weaponNameLower.includes("shuriken") ||
              weaponNameLower.includes("ranged") ||
              weaponNameLower.includes("distância") ||
              weaponDescLower.includes("distância") ||
              weaponDescLower.includes("ranged") ||
              weaponDescLower.includes("arremesso");

            const isFinesse =
              weaponNameLower.includes("adaga") ||
              weaponNameLower.includes("arco") ||
              weaponNameLower.includes("rapieira") ||
              weaponNameLower.includes("rapiara") ||
              weaponNameLower.includes("espada curta") ||
              weaponNameLower.includes("chicote") ||
              weaponNameLower.includes("nunchaku") ||
              weaponNameLower.includes("kama") ||
              weaponNameLower.includes("kukri") ||
              weaponNameLower.includes("garras") ||
              weaponNameLower.includes("finesse") ||
              weaponNameLower.includes("fina") ||
              weaponNameLower.includes("acuidade") ||
              weaponDescLower.includes("fina") ||
              weaponDescLower.includes("finesse") ||
              weaponDescLower.includes("acuidade");

            const modifier = isFinesse
              ? Math.max(calcMod(stats.DES || 10), calcMod(stats.FOR || 10))
              : calcMod(stats.FOR || 10);

            // Fighting style checks
            const hasArchery = fightingStyle === "Arquearia (Archery)" || (typeof fightingStyle === "string" && fightingStyle.toLowerCase().includes("arquearia"));
            const hasDueling = fightingStyle === "Duelo (Dueling)" || (typeof fightingStyle === "string" && fightingStyle.toLowerCase().includes("duelo"));

            let hitBonus = modifier + profBonus;
            let archeryBonus = 0;
            if (isRanged && hasArchery) {
              hitBonus += 2;
              archeryBonus = 2;
            }

            let bonusDamage = isRaging ? modifier + 2 : modifier;
            let duelingBonus = 0;
            if (!isRanged && hasDueling) {
              bonusDamage += 2;
              duelingBonus = 2;
            }

            const dmgDie = weapon.bonus || 8; // Custom damage die size (e.g. d6, d8, d10)

            return (
              <div
                key={idx}
                className="rounded-xl p-3 border border-red-500/20 bg-red-500/5 hover:border-red-500/30 transition-all flex flex-col justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-bold text-sm text-red-300 truncate">{weapon.name}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">
                    Mod: {formatModifier(modifier)} • Acerto: {formatModifier(hitBonus)} • Dano: 1d{dmgDie}
                    {formatModifier(bonusDamage)}
                  </p>
                </div>
                <div className="flex gap-1.5 w-full">
                  <button
                    onClick={() =>
                      roll(20, hitBonus, `Acerto (${weapon.name})`, {
                        attr: modifier,
                        prof: profBonus,
                        ...(archeryBonus ? { extra: archeryBonus } : {})
                      })
                    }
                    className="flex-1 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-[10px] font-bold text-white transition-all active:scale-95 text-center"
                  >
                    Rolar Acerto 
                  </button>
                  <button
                    onClick={() =>
                      roll(Number(dmgDie), bonusDamage, `Dano (${weapon.name})`, {
                        attr: modifier,
                        extra: (isRaging ? 2 : 0) + duelingBonus,
                      })
                    }
                    className="flex-1 py-1.5 rounded-lg border border-red-500/30 text-[10px] font-bold text-red-300 hover:bg-red-500/10 transition-all active:scale-95 text-center"
                  >
                    Rolar Dano 
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
