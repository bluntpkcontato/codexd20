import React from 'react';
import { Heart, Tent, Moon, Flame, Shield } from 'lucide-react';
import { Character } from '../../types/dnd';

interface RestControlsProps {
  character: Character;
}

export default function RestControls({ character }: RestControlsProps) {
  const hpPercent = (character.hpCurrent / character.hpMax) * 100;
  
  // Health bar color based on percentage
  let healthColor = 'bg-emerald-500';
  if (hpPercent < 50) healthColor = 'bg-amber-500';
  if (hpPercent < 20) healthColor = 'bg-red-500';

  return (
    <div className="flex flex-col gap-4">
      {/* HP Tracking Container */}
      <div className="p-5 rounded-xl border border-zinc-800/50 bg-zinc-900/40 backdrop-blur-xl shadow-2xl relative overflow-hidden group">
        <Heart className="absolute -bottom-6 -left-6 w-32 h-32 text-zinc-800/20 -rotate-12 transition-transform group-hover:scale-110 duration-700" />
        
        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 mb-1">Pontos de Vida</p>
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-serif text-zinc-100">{character.hpCurrent}</span>
                <span className="text-zinc-500 font-mono">/ {character.hpMax}</span>
              </div>
            </div>
            
            {character.hpTemp > 0 && (
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-widest font-bold text-cyan-600 mb-1">Temp HP</p>
                <span className="text-2xl font-serif text-cyan-400">+{character.hpTemp}</span>
              </div>
            )}
          </div>

          {/* Health Bar */}
          <div className="h-2 w-full bg-zinc-950 rounded-full overflow-hidden border border-zinc-800 shadow-inner">
            <div 
              className={`h-full ${healthColor} rounded-full transition-all duration-500 ease-out`} 
              style={{ width: `${hpPercent}%` }} 
            />
          </div>
          
          {/* Death Saves (Testes de Morte) - Só aparece se HP = 0 */}
          {character.hpCurrent === 0 && (
            <div className="mt-2 border-t border-red-900/50 pt-3 flex flex-col gap-2">
              <p className="text-[10px] uppercase tracking-widest font-bold text-red-500 text-center animate-pulse">Testes de Morte</p>
              <div className="flex justify-between items-center px-4">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full border border-zinc-600 bg-zinc-950" />
                  <div className="w-3 h-3 rounded-full border border-zinc-600 bg-zinc-950" />
                  <div className="w-3 h-3 rounded-full border border-zinc-600 bg-zinc-950" />
                </div>
                <Heart className="w-4 h-4 text-zinc-600" />
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full border border-zinc-600 bg-zinc-950" />
                  <div className="w-3 h-3 rounded-full border border-zinc-600 bg-zinc-950" />
                  <div className="w-3 h-3 rounded-full border border-zinc-600 bg-zinc-950" />
                </div>
              </div>
            </div>
          )}
          
          {/* Hit Dice */}
          {character.hpCurrent > 0 && (
            <div className="flex justify-between items-center mt-2 border-t border-zinc-800/50 pt-3">
              <span className="text-xs font-bold tracking-widest text-zinc-500 uppercase">Dados de Vida</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-mono text-zinc-300">{character.hitDice.current} / {character.hitDice.total}</span>
                <span className="text-xs px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 font-mono">d{character.hitDice.face}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Rest Buttons */}
      <div className="grid grid-cols-2 gap-4">
        <button className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-zinc-800/50 bg-zinc-900/40 backdrop-blur-xl hover:bg-zinc-800 hover:border-amber-900/50 hover:shadow-[0_0_15px_rgba(217,119,6,0.15)] transition-all duration-300 group">
          <Tent className="w-6 h-6 text-amber-600/70 group-hover:text-amber-500 transition-colors" />
          <span className="text-xs font-bold tracking-wider text-zinc-400 group-hover:text-zinc-200 uppercase">Descanso Curto</span>
        </button>

        <button className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-zinc-800/50 bg-zinc-900/40 backdrop-blur-xl hover:bg-zinc-800 hover:border-indigo-900/50 hover:shadow-[0_0_15px_rgba(79,70,229,0.15)] transition-all duration-300 group">
          <Moon className="w-6 h-6 text-indigo-600/70 group-hover:text-indigo-400 transition-colors" />
          <span className="text-xs font-bold tracking-wider text-zinc-400 group-hover:text-zinc-200 uppercase">Descanso Longo</span>
        </button>
      </div>
    </div>
  );
}
