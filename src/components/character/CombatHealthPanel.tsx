"use client";

import React, { useState } from "react";
import { Heart, Scroll } from "lucide-react";

interface CombatHealthPanelProps {
  hp: number;
  setHp: (val: number) => void;
  maxHp: number;
  tempHp: number;
  setTempHp: (val: number) => void;
  saveCharacterChanges: (changes: any) => void;
  character: any;
  setHpHistoryList: (list: any[]) => void;
  setShowHpHistoryModal: (show: boolean) => void;
}

export default function CombatHealthPanel({
  hp,
  setHp,
  maxHp,
  tempHp,
  setTempHp,
  saveCharacterChanges,
  character,
  setHpHistoryList,
  setShowHpHistoryModal,
}: CombatHealthPanelProps) {
  const [inputValue, setInputValue] = useState("");

  const maxHpVal = maxHp > 0 ? maxHp : 10;
  const hpPct = Math.max(0, Math.min(100, (hp / maxHpVal) * 100));
  const tempHpPct = Math.max(0, Math.min(100, (tempHp / maxHpVal) * 100));

  // Validate number input
  const getValidatedAmount = (): number | null => {
    if (!inputValue.trim()) return null;
    const amount = Number(inputValue);
    if (isNaN(amount) || amount <= 0 || !Number.isInteger(amount)) {
      alert("Por favor, insira um número inteiro positivo válido.");
      return null;
    }
    return amount;
  };

  // 1. Damage Rule: Reduces Temp HP first, then current HP. Capped at 0.
  const handleApplyDamage = () => {
    const amount = getValidatedAmount();
    if (amount === null) return;

    let remainingDmg = amount;
    let newTemp = tempHp;
    let newHp = hp;

    if (newTemp > 0) {
      if (newTemp >= remainingDmg) {
        newTemp -= remainingDmg;
        remainingDmg = 0;
      } else {
        remainingDmg -= newTemp;
        newTemp = 0;
      }
    }

    newHp = Math.max(0, newHp - remainingDmg);

    setHp(newHp);
    setTempHp(newTemp);
    setInputValue("");
    saveCharacterChanges({ stats: { currentHp: newHp, tempHp: newTemp } });
  };

  // 2. Heal Rule: Affects only real HP, capped at max HP.
  const handleApplyHeal = () => {
    const amount = getValidatedAmount();
    if (amount === null) return;

    const newHp = Math.min(maxHpVal, hp + amount);
    setHp(newHp);
    setInputValue("");
    saveCharacterChanges({ stats: { currentHp: newHp } });
  };

  // 3. Temp HP Rule: Replace if higher, or confirm if lower/equal.
  const handleApplyTempHp = () => {
    const amount = getValidatedAmount();
    if (amount === null) return;

    if (tempHp > 0 && amount <= tempHp) {
      const confirm = window.confirm(
        `Seu HP Temporário atual (${tempHp}) é maior ou igual ao novo valor (${amount}). Deseja substituir mesmo assim?`
      );
      if (!confirm) return;
    }

    setTempHp(amount);
    setInputValue("");
    saveCharacterChanges({ stats: { tempHp: amount } });
  };

  const getHitDie = () => {
    const charClass = character?.char_class || character?.class_name || "Guerreiro";
    if (charClass === "Bárbaro") return 12;
    if (["Guerreiro", "Paladino", "Patrulheiro"].includes(charClass)) return 10;
    if (["Mago", "Feiticeiro"].includes(charClass)) return 6;
    return 8;
  };

  const handleOpenHpHistory = () => {
    const hitDie = getHitDie();
    const conMod = Math.floor(((character?.stats?.CON || 10) - 10) / 2);
    const dbHistory = character?.stats?.hpHistory || [];
    const populated = [];
    for (let lvl = 1; lvl <= (character?.level || 1); lvl++) {
      const existing = dbHistory.find((h: any) => h.level === lvl);
      if (existing) {
        populated.push({
          level: lvl,
          rolled: existing.rolled !== undefined ? existing.rolled : (lvl === 1 ? hitDie : Math.floor(hitDie / 2) + 1),
          conMod: existing.conMod !== undefined ? existing.conMod : conMod,
          method: existing.method || (lvl === 1 ? "max" : "average"),
        });
      } else {
        populated.push({
          level: lvl,
          rolled: lvl === 1 ? hitDie : Math.floor(hitDie / 2) + 1,
          conMod: conMod,
          method: lvl === 1 ? "max" : "average",
        });
      }
    }
    setHpHistoryList(populated);
    setShowHpHistoryModal(true);
  };

  const isUnconscious = hp === 0;

  return (
    <div className="rounded-2xl border border-white/5 bg-black/30 p-5 space-y-4 relative overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-t from-red-500/5 to-transparent opacity-50 pointer-events-none" />

      {/* Row: Header and Unconscious tag */}
      <div className="flex justify-between items-center relative z-10">
        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
          <Heart className={`w-3.5 h-3.5 ${isUnconscious ? "text-red-500 animate-pulse" : "text-emerald-400"}`} /> 
          Pontos de Vida
        </p>
        <div className="flex items-center gap-2">
          {isUnconscious && (
            <span className="px-2 py-0.5 text-[9px] font-black uppercase tracking-wider bg-red-600/30 border border-red-500/50 text-red-200 rounded animate-pulse">
              Inconsciente
            </span>
          )}
          {tempHp > 0 && (
            <span className="px-2 py-0.5 text-[9px] font-black uppercase tracking-wider bg-sky-600/30 border border-sky-500/50 text-sky-300 rounded">
              +{tempHp} Temp
            </span>
          )}
        </div>
      </div>

      {/* HP Bar visual wrapper */}
      <div className="relative z-10 space-y-2">
        <div className="relative w-full h-4 bg-zinc-950/80 rounded-full border border-zinc-800/80 overflow-hidden shadow-inner flex items-center">
          {/* Real HP Fill */}
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              hpPct <= 30 ? "bg-red-600" : hpPct <= 60 ? "bg-yellow-500" : "bg-emerald-500"
            }`}
            style={{ width: `${hpPct}%` }}
          />

          {/* Temp HP Layer Overlay */}
          {tempHp > 0 && (
            <div
              className="absolute top-0 bottom-0 left-0 bg-sky-400/30 border-r-2 border-sky-400/80 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, hpPct + tempHpPct)}%` }}
            />
          )}
        </div>

        {/* HP Text indicator */}
        <div className="flex justify-between items-baseline">
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-heading font-black text-white">{hp}</span>
            <span className="text-sm text-gray-500 font-bold">/ {maxHpVal}</span>
          </div>
          
          <button
            onClick={handleOpenHpHistory}
            className="text-[9px] uppercase tracking-wider text-primary hover:text-white flex items-center gap-1 bg-primary/10 border border-primary/20 hover:border-primary/50 px-2 py-1 rounded-lg hover:bg-primary/25 transition-all"
          >
            <Scroll className="w-2.5 h-2.5 text-primary" /> Histórico
          </button>
        </div>
      </div>

      {/* HP Calculator interface */}
      <div className="border-t border-white/5 pt-4 relative z-10 space-y-2">
        <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Calculadora de HP</p>
        <div className="flex gap-2">
          <input
            type="number"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Qtd..."
            className="w-20 px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs font-bold text-center text-white focus:outline-none focus:border-primary/50"
            min="1"
            step="1"
          />
          <button
            onClick={handleApplyDamage}
            className="flex-1 py-2 rounded-xl text-xs font-bold bg-red-600/20 text-red-400 border border-red-500/30 hover:bg-red-600/30 hover:border-red-500/50 transition-all"
          >
            Dano 
          </button>
          <button
            onClick={handleApplyHeal}
            className="flex-1 py-2 rounded-xl text-xs font-bold bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600/30 hover:border-emerald-500/50 transition-all"
          >
            Cura 
          </button>
          <button
            onClick={handleApplyTempHp}
            className="flex-1 py-2 rounded-xl text-xs font-bold bg-sky-600/20 text-sky-400 border border-sky-500/30 hover:bg-sky-600/30 hover:border-sky-500/50 transition-all"
          >
            Temp 
          </button>
        </div>
      </div>
    </div>
  );
}
