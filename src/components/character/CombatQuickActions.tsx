"use client";

import React, { useState } from "react";
import { Heart, Shield, Zap } from "lucide-react";
import { getSpellcastingAbility } from "@/utils/dndMath";
import { calculateSavingThrowBonus } from "@/lib/rules/savingThrows";

interface CombatQuickActionsProps {
  character: any;
  inventory: any[];
  setInventory: (inv: any[]) => void;
  saveCharacterChanges: (changes: any) => void;
  spellSlots: any;
  setSpellSlots: (slots: any) => void;
  hp: number;
  setHp: (val: number) => void;
  maxHp: number;
  profBonus: number;
  calcMod: (score: number) => number;
  stats: any;
  roll: (sides: number, modifier: number, label: string, breakdown?: any) => void;
  setRollLog: (cb: (p: any[]) => any[]) => void;
}

export default function CombatQuickActions({
  character,
  inventory,
  setInventory,
  saveCharacterChanges,
  spellSlots,
  setSpellSlots,
  hp,
  setHp,
  maxHp,
  profBonus,
  calcMod,
  stats,
  roll,
  setRollLog,
}: CombatQuickActionsProps) {
  const [loading, setLoading] = useState(false);

  const charClass = character?.char_class || character?.class_name || "Guerreiro";
  const knownSpells = character?.spells || [];
  const hasCureWounds = knownSpells.some((s: string) =>
    s.toLowerCase().includes("curar ferimentos") || s.toLowerCase().includes("cure wounds")
  );
  const spellClassAbility = getSpellcastingAbility(charClass);
  const spellcastingAbilityMod = spellClassAbility ? calcMod(stats[spellClassAbility] || 10) : 0;
  const hasSpellSlots1 = spellSlots?.[1] && spellSlots[1].current > 0;

  // Find healing potion in inventory
  const potionItem = inventory.find((i) => {
    const n = (i.name || "").toLowerCase();
    return n.includes("poção de cura") || n.includes("potion of healing") || n.includes("poção de cura maior");
  });

  const isFighter = charClass === "Guerreiro";
  const fighterLevel = character?.level || 1;
  const maxActionSurges = fighterLevel >= 17 ? 2 : fighterLevel >= 2 ? 1 : 0;
  const actionSurges = character?.stats?.actionSurgeUses ?? maxActionSurges;
  const secondWindUsed = Boolean(character?.stats?.secondWindUsed);

  const handleUsePotion = async () => {
    if (!potionItem || loading) return;
    setLoading(true);

    try {
      const isGreater = potionItem.name.toLowerCase().includes("maior") || potionItem.name.toLowerCase().includes("greater");
      const r1 = Math.floor(Math.random() * 4) + 1;
      const r2 = Math.floor(Math.random() * 4) + 1;
      let healVal = r1 + r2 + 2;
      let label = "Poção de Cura";

      if (isGreater) {
        const r3 = Math.floor(Math.random() * 4) + 1;
        const r4 = Math.floor(Math.random() * 4) + 1;
        healVal = r1 + r2 + r3 + r4 + 4;
        label = "Poção de Cura Maior";
      }

      const nextHp = Math.min(maxHp, hp + healVal);
      setHp(nextHp);

      // Decrement amount or remove from inventory
      const updatedInventory = [...inventory];
      const idx = updatedInventory.findIndex((i) => i.name === potionItem.name);
      if (idx !== -1) {
        if (updatedInventory[idx].amount > 1) {
          updatedInventory[idx] = { ...updatedInventory[idx], amount: updatedInventory[idx].amount - 1 };
        } else {
          updatedInventory.splice(idx, 1);
        }
      }
      setInventory(updatedInventory);
      
      await saveCharacterChanges({ inventory: updatedInventory, stats: { currentHp: nextHp } });

      setRollLog((p) => [
        {
          label: `Usou ${label}`,
          result: healVal,
          modifier: 0,
          sides: 4,
          total: healVal,
          isCrit: false,
          isFail: false,
          breakdown: { extra: healVal },
        },
        ...p,
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSecondWind = async () => {
    if (!isFighter || secondWindUsed || loading) return;
    setLoading(true);

    try {
      const rollVal = Math.floor(Math.random() * 10) + 1;
      const lvl = character?.level || 1;
      const healVal = rollVal + lvl;
      const nextHp = Math.min(maxHp, hp + healVal);
      
      setHp(nextHp);
      await saveCharacterChanges({ stats: { currentHp: nextHp, secondWindUsed: true } });

      setRollLog((p) => [
        {
          label: "Usou Retomar o Fôlego",
          result: rollVal,
          modifier: lvl,
          sides: 10,
          total: healVal,
          isCrit: false,
          isFail: false,
          breakdown: { attr: lvl },
        },
        ...p,
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleActionSurge = async () => {
    if (!isFighter || fighterLevel < 2 || actionSurges <= 0 || loading) return;
    setLoading(true);
    try {
      const remaining = actionSurges - 1;
      await saveCharacterChanges({ stats: { actionSurgeUses: remaining } });
      setRollLog((previous) => [{
        label: "Usou Surto de Ação: ação adicional disponível neste turno",
        result: 0,
        modifier: 0,
        sides: 0,
        total: 0,
        isCrit: false,
        isFail: false,
      }, ...previous]);
    } finally {
      setLoading(false);
    }
  };

  const handleCureWounds = async () => {
    if (!hasCureWounds || !hasSpellSlots1 || loading) return;
    setLoading(true);

    try {
      const rollVal = Math.floor(Math.random() * 8) + 1;
      const healVal = rollVal + spellcastingAbilityMod;
      const nextHp = Math.min(maxHp, hp + healVal);

      // Spend 1st-level spell slot
      const updated = { ...spellSlots, 1: { ...spellSlots[1], current: spellSlots[1].current - 1 } };
      setSpellSlots(updated);
      setHp(nextHp);
      
      await saveCharacterChanges({ stats: { currentHp: nextHp, spellSlots1: updated[1].current } });

      setRollLog((p) => [
        {
          label: "Conjurou Curar Ferimentos",
          result: rollVal,
          modifier: spellcastingAbilityMod,
          sides: 8,
          total: healVal,
          isCrit: false,
          isFail: false,
          breakdown: { attr: spellcastingAbilityMod },
        },
        ...p,
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleRollConSave = () => {
    const saveDetails = calculateSavingThrowBonus(character, "CON", 0);
    roll(20, saveDetails.total, "Salvaguarda CON", {
      attr: saveDetails.baseMod,
      prof: saveDetails.isProficient ? saveDetails.profBonus : 0,
      extra: saveDetails.extraBonus,
    });
  };

  const showCureWoundsButton = hasCureWounds && hasSpellSlots1;

  return (
    <div className="rounded-2xl border border-white/5 bg-black/30 p-5 space-y-4">
      <p className="text-xs text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
        <Shield className="w-3.5 h-3.5 text-emerald-400" />
        Ações de Recuperação & Defesa
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
        {/* Healing Actions Column */}
        <div className="flex flex-col gap-2">
          {potionItem && (
            <button
              onClick={handleUsePotion}
              disabled={loading}
              className="h-12 w-full rounded-xl font-bold text-xs flex items-center justify-center gap-2 text-emerald-300 transition-all hover:scale-[1.02] active:scale-100 px-3 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 disabled:opacity-50"
            >
              <Heart className="w-4 h-4 shrink-0 text-emerald-400" />
              <span className="truncate">Usar {potionItem.name} ({potionItem.amount})</span>
            </button>
          )}

          {isFighter && (
            <button
              onClick={handleSecondWind}
              disabled={loading || secondWindUsed}
              className="h-12 w-full rounded-xl font-bold text-xs flex items-center justify-center gap-2 text-emerald-300 transition-all hover:scale-[1.02] active:scale-100 px-3 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 disabled:opacity-45 disabled:hover:scale-100"
            >
              <Heart className="w-4 h-4 shrink-0 text-emerald-400" />
              <span className="truncate">Retomar Fôlego ({secondWindUsed ? "0/1" : "1/1"} • 1d10+{character?.level || 1})</span>
            </button>
          )}

          {isFighter && fighterLevel >= 2 && (
            <button
              onClick={handleActionSurge}
              disabled={loading || actionSurges <= 0}
              className="h-12 w-full rounded-xl font-bold text-xs flex items-center justify-center gap-2 text-amber-300 transition-all hover:scale-[1.02] active:scale-100 px-3 bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 disabled:opacity-45 disabled:hover:scale-100"
            >
              <Zap className="w-4 h-4 shrink-0 text-amber-400" />
              <span className="truncate">Surto de Ação ({actionSurges}/{maxActionSurges})</span>
            </button>
          )}

          {showCureWoundsButton && (
            <button
              onClick={handleCureWounds}
              disabled={loading}
              className="h-12 w-full rounded-xl font-bold text-xs flex items-center justify-center gap-2 text-emerald-300 transition-all hover:scale-[1.02] active:scale-100 px-3 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 disabled:opacity-50"
            >
              <Heart className="w-4 h-4 shrink-0 text-emerald-400" />
              <span className="truncate">Curar Ferimentos (1d8+{spellcastingAbilityMod})</span>
            </button>
          )}

          {!potionItem && !isFighter && !showCureWoundsButton && (
            <div className="h-12 w-full rounded-xl font-bold text-xs flex items-center justify-center gap-2 text-gray-500 bg-white/5 border border-white/5 cursor-not-allowed">
              Sem curas rápidas disponíveis
            </div>
          )}
        </div>

        {/* CON Saving Throw */}
        <button
          onClick={handleRollConSave}
          className="h-12 w-full rounded-xl font-bold text-xs flex items-center justify-center gap-2 text-rose-300 transition-all hover:scale-[1.02] active:scale-100 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20"
        >
          <Shield className="w-4 h-4" /> Salvaguarda CON
        </button>
      </div>
    </div>
  );
}
