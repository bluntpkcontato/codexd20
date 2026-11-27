"use client";

import React from "react";
import { Shield, Zap, Wind } from "lucide-react";
import { calculateInitiative } from "@/lib/rules/combat";

interface CombatStatsGridProps {
  character: any;
  getArmorClass: () => number;
  getCharacterSpeed: (char: any) => number;
  saveCharacterChanges: (changes: any) => void;
  roll: (sides: number, modifier: number, label: string, breakdown?: any) => void;
}

export default function CombatStatsGrid({
  character,
  getArmorClass,
  getCharacterSpeed,
  saveCharacterChanges,
  roll,
}: CombatStatsGridProps) {
  const stats = character?.stats || {};
  const desScore = stats.DES !== undefined ? stats.DES : (stats.des !== undefined ? stats.des : 10);
  const desMod = Math.floor((desScore - 10) / 2);

  // Core stats
  const armorClass = getArmorClass();
  const initiative = calculateInitiative(character);
  const currentSpeed = getCharacterSpeed(character);

  // Calculate base speed (without customSpeed override)
  const baseSpeed = getCharacterSpeed({
    ...character,
    stats: { ...character.stats, customSpeed: undefined },
  });

  const isCustomSpeedActive = character?.stats?.customSpeed !== undefined && character?.stats?.customSpeed !== null;

  const handleRollInitiative = () => {
    const feats = character?.feats || character?.stats?.feats || [];
    const hasAlert = feats.includes("Alerta") || feats.includes("Alert");
    const charClass = (character?.char_class || character?.class_name || "").trim().toLowerCase();
    const isBard = charClass === "bardo" || charClass === "bard";
    const level = character?.level || 1;
    const profBonus = Math.ceil(level / 4) + 1;
    const jackBonus = (isBard && level >= 2) ? Math.floor(profBonus / 2) : 0;

    roll(20, initiative, "Iniciativa", {
      attr: desMod,
      prof: 0,
      expertise: 0,
      extra: (hasAlert ? 5 : 0) + jackBonus,
    });
  };

  const handleAdjustSpeed = () => {
    const input = window.prompt(
      `Ajuste de Deslocamento:\n` +
      `- Deslocamento Base: ${baseSpeed}m\n` +
      `- Deslocamento Atual: ${currentSpeed}m\n\n` +
      `Digite o novo deslocamento total desejado (ex: 9, 10.5, 12) ou deixe em branco/cancele para restaurar o base:`,
      currentSpeed.toString()
    );

    if (input === null) return;
    
    const cleanInput = input.trim();
    if (cleanInput === "") {
      // Restore base speed
      saveCharacterChanges({ stats: { customSpeed: null } });
      return;
    }

    const val = parseFloat(cleanInput);
    if (!isNaN(val) && val > 0) {
      saveCharacterChanges({ stats: { customSpeed: val } });
    } else {
      alert("Por favor, digite um valor numérico positivo válido.");
    }
  };

  const formatModifier = (num: number) => {
    return num >= 0 ? `+${num}` : num.toString();
  };

  return (
    <div className="grid grid-cols-3 gap-3">
      {/* AC Shield */}
      <div className="rounded-2xl border border-blue-500/20 bg-black/30 p-4 text-center flex flex-col justify-center items-center relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-t from-blue-500/5 to-transparent opacity-50 pointer-events-none" />
        <Shield className="w-5 h-5 text-blue-400 mb-1" />
        <span className="text-[10px] text-gray-500 uppercase tracking-widest font-black">CA</span>
        <span className="text-4xl font-heading font-black text-blue-400 relative z-10 my-0.5">{armorClass}</span>
        <span className="text-[8px] text-zinc-500 uppercase font-serif">Defesa Ativa</span>
      </div>

      {/* Initiative Roll */}
      <button
        onClick={handleRollInitiative}
        className="rounded-2xl border border-yellow-500/20 bg-black/30 p-4 text-center flex flex-col justify-center items-center relative overflow-hidden group hover:border-yellow-500/40 transition-all hover:scale-[1.02] active:scale-95"
      >
        <div className="absolute inset-0 bg-gradient-to-t from-yellow-500/5 to-transparent opacity-50 pointer-events-none" />
        <Zap className="w-5 h-5 text-yellow-400 mb-1 group-hover:animate-bounce" />
        <span className="text-[10px] text-gray-500 uppercase tracking-widest font-black">Iniciativa</span>
        <span className="text-4xl font-heading font-black text-yellow-400 relative z-10 my-0.5">{formatModifier(initiative)}</span>
        <span className="text-[8px] text-yellow-500/70 uppercase font-serif group-hover:text-yellow-400 transition-colors">Rolar d20 </span>
      </button>

      {/* Speed Adjustment */}
      <button
        onClick={handleAdjustSpeed}
        className="rounded-2xl border border-emerald-500/20 bg-black/30 p-4 text-center flex flex-col justify-center items-center relative overflow-hidden group hover:border-emerald-500/40 transition-all hover:scale-[1.02] active:scale-95 text-left"
      >
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/5 to-transparent opacity-50 pointer-events-none" />
        <Wind className="w-5 h-5 text-emerald-400 mb-1 group-hover:animate-pulse" />
        <span className="text-[10px] text-gray-500 uppercase tracking-widest font-black">Desloc.</span>
        <span className="text-4xl font-heading font-black text-emerald-400 relative z-10 my-0.5">
          {currentSpeed}<span className="text-sm text-gray-500 font-bold ml-0.5">m</span>
        </span>
        <span className="text-[8px] text-emerald-500/70 uppercase font-serif">
          {isCustomSpeedActive ? "Ajustado " : `${Math.round((currentSpeed / 1.5) * 5)} ft`}
        </span>
      </button>
    </div>
  );
}
