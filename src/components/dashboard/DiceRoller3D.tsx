"use client";

import { useState } from "react";
import { Dices, RotateCcw } from "lucide-react";

type Roll = { die: string; result: number; critType: "normal" | "crit" | "fail" };

const DICE = [4, 6, 8, 10, 12, 20];

function PolyhedralIcon({ sides }: { sides: number }) {
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true" className="h-8 w-8">
      <path d="M22 3 39 13.5 35 35 10 39 4 16Z" fill="currentColor" opacity=".09" />
      <path d="M22 3 39 13.5 35 35 10 39 4 16 22 3Z" fill="none" stroke="currentColor" strokeWidth="1.35" />
      <path d="m22 3 5 15 12-4.5M27 18l8 17M27 18 10 39M27 18 4 16M10 39l25-4" fill="none" stroke="currentColor" strokeWidth="1" opacity=".55" />
      <text x="22" y="28" textAnchor="middle" fill="currentColor" fontSize="10" fontWeight="800">{sides}</text>
    </svg>
  );
}

export function DiceRoller3D() {
  const [history, setHistory] = useState<Roll[]>([]);
  const [activeDie, setActiveDie] = useState(20);
  const [result, setResult] = useState<number | null>(null);
  const [rolling, setRolling] = useState(false);

  const roll = (sides: number) => {
    if (rolling) return;
    setActiveDie(sides);
    setResult(null);
    setRolling(true);
    window.setTimeout(() => {
      const value = Math.floor(Math.random() * sides) + 1;
      const critType: Roll["critType"] = sides === 20 && value === 20 ? "crit" : sides === 20 && value === 1 ? "fail" : "normal";
      setResult(value);
      setHistory(previous => [{ die: `d${sides}`, result: value, critType }, ...previous].slice(0, 3));
      setRolling(false);
    }, 720);
  };

  const status = history[0]?.critType;

  return (
    <section className="codex-panel overflow-hidden p-5" aria-labelledby="dice-roller-title">
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="eyebrow">Rolagem instantânea</span>
          <h3 id="dice-roller-title" className="mt-1.5 flex items-center gap-2 font-heading text-sm font-bold uppercase tracking-wide text-primary">
            <Dices className="h-4 w-4" /> Oráculo de dados
          </h3>
          <p className="mt-2 max-w-xs text-[11px] leading-5 text-text-secondary">Escolha o dado. O resultado fica registrado para consulta rápida.</p>
        </div>
        <button type="button" onClick={() => { setHistory([]); setResult(null); }} aria-label="Limpar histórico de rolagens" className="icon-button">
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-[132px_1fr] lg:grid-cols-1 xl:grid-cols-[132px_1fr]">
        <div className="dice-stage" aria-live="polite">
          <div className={`dice-object ${rolling ? "is-rolling" : ""} ${status === "crit" ? "is-critical" : status === "fail" ? "is-failure" : ""}`}>
            <span className="dice-face dice-face-front">{rolling ? "" : result ?? activeDie}</span>
            <span className="dice-face dice-face-back">D{activeDie}</span>
            <span className="dice-face dice-face-right" />
            <span className="dice-face dice-face-left" />
            <span className="dice-face dice-face-top" />
            <span className="dice-face dice-face-bottom" />
          </div>
          <span className="mt-3 text-[9px] font-bold uppercase tracking-[.2em] text-text-muted">
            {rolling ? "Rolando" : result ? `Resultado d${activeDie}` : `Pronto para d${activeDie}`}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {DICE.map(sides => (
            <button
              key={sides}
              type="button"
              onClick={() => roll(sides)}
              disabled={rolling}
              aria-label={`Rolar dado de ${sides} lados`}
              aria-pressed={activeDie === sides}
              className="dice-choice group"
            >
              <PolyhedralIcon sides={sides} />
              <span>d{sides}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/[.06] pt-3" aria-label="Últimas rolagens">
        {[0, 1, 2].map(index => {
          const item = history[index];
          return (
            <div key={index} className="flex min-h-10 items-center justify-between rounded-lg border border-white/[.05] bg-black/20 px-2.5">
              <span className="text-[9px] font-bold uppercase tracking-wider text-text-muted">{item?.die || "—"}</span>
              <span className={`font-heading text-sm font-black ${item?.critType === "crit" ? "text-success" : item?.critType === "fail" ? "text-danger" : "text-text-primary"}`}>{item?.result ?? "—"}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
