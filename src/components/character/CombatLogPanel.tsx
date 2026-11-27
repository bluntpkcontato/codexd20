"use client";

import React from "react";

interface CombatLogPanelProps {
  rollLog: any[];
}

export default function CombatLogPanel({ rollLog }: CombatLogPanelProps) {
  if (rollLog.length === 0) return null;

  return (
    <div className="rounded-2xl border border-white/5 bg-black/30 p-5 space-y-3">
      <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">
        Log de Combate
      </p>
      
      <div className="space-y-1.5 max-h-48 overflow-y-auto">
        {rollLog.slice(0, 5).map((r, i) => (
          <div
            key={i}
            className="flex justify-between items-center text-xs border-b border-white/5 pb-1 gap-2"
          >
            <span className={i === 0 ? "text-gray-200 font-medium" : "text-gray-500 font-normal"}>
              {r.label}
            </span>
            <div className="text-right shrink-0">
              {r.sides > 0 && (
                <span className="text-[9px] text-gray-500 block font-mono">
                  d{r.sides}: {r.result}
                  {r.modifier !== 0 ? ` ${r.modifier >= 0 ? "+" : ""}${r.modifier}` : ""}
                </span>
              )}
              <span
                className={`font-heading font-black text-[11px] ${
                  r.isCrit
                    ? "text-yellow-400"
                    : r.isFail
                    ? "text-red-500 animate-pulse"
                    : i === 0
                    ? "text-primary"
                    : "text-gray-600"
                }`}
              >
                {r.isCrit ? " CRÍTICO! " : r.isFail ? " FALHA! " : ""}
                {r.sides > 0 ? r.total : ""}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
