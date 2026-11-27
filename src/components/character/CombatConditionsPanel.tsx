"use client";

import React from "react";
import { CONDITIONS } from "@/data/characterConstants";

interface CombatConditionsPanelProps {
  conditions: string[];
  setConditions: React.Dispatch<React.SetStateAction<string[]>>;
}

export default function CombatConditionsPanel({
  conditions,
  setConditions,
}: CombatConditionsPanelProps) {
  
  const handleToggleCondition = (name: string) => {
    setConditions((p) =>
      p.includes(name) ? p.filter((x) => x !== name) : [...p, name]
    );
  };

  return (
    <div className="rounded-2xl border border-white/5 bg-black/30 p-5 space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">
          Condições do Personagem
        </p>
        {conditions.length > 0 && (
          <button
            onClick={() => setConditions([])}
            className="text-[9px] uppercase font-bold text-red-400 hover:text-red-300"
          >
            Limpar Todas
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {CONDITIONS.map((c) => {
          const active = conditions.includes(c.name);
          return (
            <button
              key={c.name}
              onClick={() => handleToggleCondition(c.name)}
              title={c.desc}
              aria-pressed={active}
              className={`flex flex-col gap-1 p-2 rounded-xl border text-left transition-all hover:scale-[1.02] active:scale-100 ${
                active
                  ? "bg-red-500/10 border-red-500/50 text-red-200"
                  : "bg-white/5 border-white/5 text-gray-400 hover:border-white/10"
              }`}
            >
              <span className="text-xs font-bold">{c.name}</span>
              <span className="text-[9px] text-gray-500 leading-normal line-clamp-2">
                {c.desc}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
