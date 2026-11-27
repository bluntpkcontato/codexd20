"use client";

import React, { useState } from "react";
import { Coffee, Moon } from "lucide-react";
import { getSpellSlotsByLevel } from "@/utils/dndMath";

interface CombatRestPanelProps {
  character: any;
  maxHp: number;
  hitDice: number;
  maxHitDice: number;
  setHp: (val: number) => void;
  setHitDice: (val: number) => void;
  saveCharacterChanges: (changes: any) => void;
  setRollLog: (cb: (p: any[]) => any[]) => void;
  
  // Class resource maxes and setters to reset on Long Rest
  setSuperiorityDice: (val: number) => void;
  maxSuperiorityDice: number;
  setRageSlots: (val: number) => void;
  maxRageSlots: number;
  setSpellSlots: (slots: any) => void;
  setSorceryPoints: (val: number) => void;
  maxSorceryPoints: number;
  setKiPoints: (val: number) => void;
  maxKiPoints: number;
  setBardicInspirations: (val: number) => void;
  maxBardicInspirations: number;
  setChannelDivinity: (val: number) => void;
  maxChannelDivinity: number;
  setWildShapes: (val: number) => void;
  maxWildShapes: number;

  onShortRestClick: () => void;
}

export default function CombatRestPanel({
  character,
  maxHp,
  hitDice,
  maxHitDice,
  setHp,
  setHitDice,
  saveCharacterChanges,
  setRollLog,

  setSuperiorityDice,
  maxSuperiorityDice,
  setRageSlots,
  maxRageSlots,
  setSpellSlots,
  setSorceryPoints,
  maxSorceryPoints,
  setKiPoints,
  maxKiPoints,
  setBardicInspirations,
  maxBardicInspirations,
  setChannelDivinity,
  maxChannelDivinity,
  setWildShapes,
  maxWildShapes,

  onShortRestClick,
}: CombatRestPanelProps) {
  const [loading, setLoading] = useState(false);

  const handleShortRest = async () => {
    if (loading) return;

    setLoading(true);
    try {
      const charClass = character?.char_class || character?.class_name || "Guerreiro";
      const level = character?.level || 1;
      const statsToSave: Record<string, any> = {};

      if (charClass === "Guerreiro") {
        setSuperiorityDice(maxSuperiorityDice);
        statsToSave.superiorityDice = maxSuperiorityDice;
        statsToSave.actionSurgeUses = level >= 17 ? 2 : level >= 2 ? 1 : 0;
        statsToSave.secondWindUsed = false;
        statsToSave.usedRunes = [];
      } else if (charClass === "Monge" && level >= 2) {
        setKiPoints(maxKiPoints);
        statsToSave.kiPoints = maxKiPoints;
      } else if (charClass === "Druida" && level >= 2) {
        setWildShapes(maxWildShapes);
        statsToSave.wildShapes = maxWildShapes;
      } else if (charClass === "Clérigo" || charClass === "Paladino") {
        setChannelDivinity(maxChannelDivinity);
        statsToSave.channelDivinity = maxChannelDivinity;
      } else if (charClass === "Bardo" && level >= 5) {
        // Fonte de Inspiração (Bardo Nv 5+ recupera em descanso curto)
        setBardicInspirations(maxBardicInspirations);
        statsToSave.bardicInspirations = maxBardicInspirations;
      } else if (charClass === "Bruxo") {
        // Magia de Pacto recupera todos os espaços em Descanso Curto!
        const pactSlots = getSpellSlotsByLevel(
          level,
          charClass,
          character?.subclass || character?.stats?.subclass
        );
        const updatedSlots = Object.fromEntries(
          Array.from({ length: 9 }, (_, i) => {
            const circle = i + 1;
            return [circle, { current: pactSlots[circle], max: pactSlots[circle] }];
          })
        );
        setSpellSlots(updatedSlots);
        Array.from({ length: 9 }, (_, i) => i + 1).forEach((circle) => {
          statsToSave[`spellSlots${circle}`] = pactSlots[circle];
        });
        statsToSave.hexbladeCurseActive = false;
      }

      if (Object.keys(statsToSave).length > 0) {
        await saveCharacterChanges({ stats: statsToSave });
      }
      setRollLog(previous => [{
        label: "Descanso Curto Iniciado (Recursos de Descanso Curto restaurados)",
        result: 0,
        modifier: 0,
        sides: 0,
        total: 0,
        isCrit: false,
        isFail: false,
      }, ...previous]);
      onShortRestClick();
    } finally {
      setLoading(false);
    }
  };

  const handleLongRest = async () => {
    if (loading) return;
    
    const confirm = window.confirm(
      "Confirmar Descanso Longo?\n\n" +
      "Isso irá restaurar todos os seus Pontos de Vida, recuperar metade dos Dados de Vida totais e restaurar todos os seus espaços de magia e recursos de classe."
    );
    if (!confirm) return;

    setLoading(true);
    try {
      setHp(maxHp);
      
      const restoredHitDice = Math.max(1, Math.floor(maxHitDice / 2));
      const newHitDice = Math.min(maxHitDice, hitDice + restoredHitDice);
      setHitDice(newHitDice);

      const statsToSave: any = {
        currentHp: maxHp,
        hitDice: newHitDice,
      };

      const charClass = character?.char_class || character?.class_name || "Guerreiro";

      if (charClass === "Guerreiro") {
        setSuperiorityDice(maxSuperiorityDice);
        statsToSave.superiorityDice = maxSuperiorityDice;
        statsToSave.actionSurgeUses = (character?.level || 1) >= 17 ? 2 : (character?.level || 1) >= 2 ? 1 : 0;
        statsToSave.secondWindUsed = false;
        statsToSave.usedRunes = [];
      } else if (charClass === "Bárbaro") {
        setRageSlots(maxRageSlots);
        statsToSave.rageSlots = maxRageSlots;
      } else if (charClass === "Feiticeiro") {
        setSorceryPoints(maxSorceryPoints);
        statsToSave.sorceryPoints = maxSorceryPoints;
      } else if (charClass === "Monge") {
        setKiPoints(maxKiPoints);
        statsToSave.kiPoints = maxKiPoints;
      } else if (charClass === "Bardo") {
        setBardicInspirations(maxBardicInspirations);
        statsToSave.bardicInspirations = maxBardicInspirations;
      } else if (charClass === "Clérigo" || charClass === "Paladino") {
        setChannelDivinity(maxChannelDivinity);
        statsToSave.channelDivinity = maxChannelDivinity;
      } else if (charClass === "Druida") {
        setWildShapes(maxWildShapes);
        statsToSave.wildShapes = maxWildShapes;
      }

      // Reset spell slots
      const fullSlots = getSpellSlotsByLevel(
        character?.level || 1,
        character?.char_class || character?.class_name,
        character?.subclass || character?.stats?.subclass
      );
      const updatedSlots = Object.fromEntries(
        Array.from({ length: 9 }, (_, i) => {
          const circle = i + 1;
          return [circle, { current: fullSlots[circle], max: fullSlots[circle] }];
        })
      );
      setSpellSlots(updatedSlots);
      Array.from({ length: 9 }, (_, i) => i + 1).forEach(circle => {
        statsToSave[`spellSlots${circle}`] = fullSlots[circle];
      });

      // Reset Arcane Recovery for Wizard
      if (charClass === "Mago") {
        statsToSave.arcaneRecoveryUsed = false;
      }

      // Reset Rune Knight Runes
      if (statsToSave.usedRunes) {
        statsToSave.usedRunes = [];
      }

      await saveCharacterChanges({ stats: statsToSave });

      setRollLog((p) => [
        {
          label: "Descanso Longo Concluído",
          result: 0,
          modifier: 0,
          sides: 0,
          total: 0,
          isCrit: false,
          isFail: false,
        },
        ...p,
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/5 bg-black/30 p-5 space-y-4">
      <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">
        Ações de Descanso
      </p>

      <div className="grid grid-cols-2 gap-2.5">
        {/* Short Rest */}
        <button
          onClick={handleShortRest}
          disabled={loading}
          className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-emerald-500/10 bg-emerald-500/5 hover:bg-emerald-500/10 hover:border-emerald-500/30 text-emerald-300 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50"
        >
          <Coffee className="w-5 h-5 text-emerald-400" />
          <span className="text-[10px] font-bold uppercase">Descanso Curto</span>
        </button>

        {/* Long Rest */}
        <button
          onClick={handleLongRest}
          disabled={loading}
          className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-blue-500/10 bg-blue-500/5 hover:bg-blue-500/10 hover:border-blue-500/30 text-blue-300 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50"
        >
          <Moon className="w-5 h-5 text-blue-400" />
          <span className="text-[10px] font-bold uppercase">Descanso Longo</span>
        </button>
      </div>
    </div>
  );
}
