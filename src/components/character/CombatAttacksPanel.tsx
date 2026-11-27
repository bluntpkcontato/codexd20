"use client";

import React from "react";
import { Sword } from "lucide-react";
import { computeWeaponCombatStats } from "@/utils/dndMath";

interface CombatAttacksPanelProps {
  character?: any;
  inventory: any[];
  stats: any;
  calcMod: (score: number) => number;
  isRaging: boolean;
  profBonus: number;
  roll: (sides: number, modifier: number, label: string, breakdown?: any) => void;
  rollWeaponDamage?: (diceCount: number, diceSides: number, modifier: number, label: string, breakdown?: any) => void;
}

export default function CombatAttacksPanel({
  character,
  inventory,
  stats,
  isRaging,
  profBonus,
  roll,
  rollWeaponDamage,
}: CombatAttacksPanelProps) {
  const equippedWeapons = inventory.filter((i) => i.type === "Arma" && i.equipped);

  const formatModifier = (num: number) => {
    return num >= 0 ? `+${num}` : num.toString();
  };

  const fightingStyle = character?.fighting_style || stats?.fightingStyle || "";
  const effectiveChar = character || { stats, char_class: "Guerreiro", level: Math.max(1, (profBonus - 1) * 4 - 3) };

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
            const combat = computeWeaponCombatStats(weapon, effectiveChar, inventory, isRaging);
            const { spec, abilityUsed, abilityMod, archeryBonus, rageBonus, duelingBonus, hitBonus, damageBonus } = combat;

            return (
              <div
                key={idx}
                className="rounded-xl p-3 border border-red-500/20 bg-red-500/5 hover:border-red-500/30 transition-all flex flex-col justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-bold text-sm text-red-300 truncate">{weapon.name}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">
                    {abilityUsed} {formatModifier(abilityMod)} • Acerto: {formatModifier(hitBonus)} • Dano: {spec.label}
                    {formatModifier(damageBonus)}
                  </p>
                </div>
                <div className="flex gap-1.5 w-full">
                  <button
                    onClick={() =>
                      roll(20, hitBonus, `Acerto (${weapon.name})`, {
                        attr: abilityMod,
                        prof: profBonus,
                        ...(archeryBonus ? { extra: archeryBonus } : {}),
                      })
                    }
                    className="flex-1 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-[10px] font-bold text-white transition-all active:scale-95 text-center"
                  >
                    Rolar Acerto
                  </button>
                  <button
                    onClick={() => {
                      const breakdown = {
                        attr: abilityMod,
                        extra: rageBonus + duelingBonus,
                      };
                      if (rollWeaponDamage) {
                        rollWeaponDamage(spec.diceCount, spec.diceSides, damageBonus, `Dano (${weapon.name})`, breakdown);
                      } else {
                        roll(spec.diceSides, damageBonus, `Dano (${weapon.name})`, breakdown);
                      }
                    }}
                    className="flex-1 py-1.5 rounded-lg border border-red-500/30 text-[10px] font-bold text-red-300 hover:bg-red-500/10 transition-all active:scale-95 text-center"
                  >
                    Rolar Dano ({spec.label})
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
