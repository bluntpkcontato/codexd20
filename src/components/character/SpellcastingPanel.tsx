import React from 'react';
import { Sparkles, BookOpen, Flame, Shield } from 'lucide-react';
import { Character } from '../../types/dnd';

interface SpellcastingPanelProps {
  character: Character;
}

export default function SpellcastingPanel({ character }: SpellcastingPanelProps) {
  if (!character.spellcasting) return null;

  const { spellcasting } = character;
  
  // Group spells by level
  const spellsByLevel = spellcasting.spells.reduce((acc, spell) => {
    if (!acc[spell.level]) acc[spell.level] = [];
    acc[spell.level].push(spell);
    return acc;
  }, {} as Record<number, typeof spellcasting.spells>);

  return (
    <div className="flex flex-col gap-6">
      
      {/* Spellcasting Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-indigo-900/30 bg-indigo-950/20 backdrop-blur-xl shadow-lg flex flex-col items-center justify-center relative overflow-hidden group">
          <BookOpen className="absolute -bottom-2 -right-2 w-16 h-16 text-indigo-500/10 rotate-12 transition-transform group-hover:scale-110" />
          <span className="text-[10px] uppercase tracking-widest font-bold text-indigo-400/70 z-10 mb-1">Atributo</span>
          <span className="text-2xl font-serif text-indigo-200 z-10">{spellcasting.ability}</span>
        </div>
        
        <div className="p-4 rounded-xl border border-indigo-900/30 bg-indigo-950/20 backdrop-blur-xl shadow-lg flex flex-col items-center justify-center relative overflow-hidden group">
          <Shield className="absolute -bottom-2 -left-2 w-16 h-16 text-indigo-500/10 -rotate-12 transition-transform group-hover:scale-110" />
          <span className="text-[10px] uppercase tracking-widest font-bold text-indigo-400/70 z-10 mb-1">CD Magia</span>
          <span className="text-3xl font-serif text-indigo-200 z-10">{spellcasting.spellSaveDC}</span>
        </div>

        <div className="p-4 rounded-xl border border-indigo-900/30 bg-indigo-950/20 backdrop-blur-xl shadow-lg flex flex-col items-center justify-center relative overflow-hidden group">
          <Sparkles className="absolute -top-2 -right-2 w-16 h-16 text-indigo-500/10 transition-transform group-hover:rotate-45" />
          <span className="text-[10px] uppercase tracking-widest font-bold text-indigo-400/70 z-10 mb-1">Ataque</span>
          <span className="text-3xl font-serif text-indigo-200 z-10">+{spellcasting.spellAttackBonus}</span>
        </div>
      </div>

      {/* Spells List */}
      <div className="flex flex-col gap-6">
        {Object.entries(spellsByLevel).map(([levelStr, spells]) => {
          const level = parseInt(levelStr);
          const slotInfo = spellcasting.slots.find(s => s.level === level);
          
          return (
            <div key={level} className="p-5 rounded-xl border border-zinc-800/50 bg-zinc-900/40 backdrop-blur-xl shadow-2xl">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-zinc-800/50">
                <h2 className="text-xs uppercase tracking-widest font-bold text-zinc-400">
                  {level === 0 ? 'Truques (Cantrips)' : `Magias de Nível ${level}`}
                </h2>
                
                {/* Slots Tracker */}
                {level > 0 && slotInfo && (
                  <div className="flex gap-1">
                    {Array.from({ length: slotInfo.total }).map((_, i) => (
                      <div 
                        key={i} 
                        className={`w-3 h-3 rounded-full border ${i < slotInfo.total - slotInfo.expended ? 'bg-indigo-500 border-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-zinc-950 border-zinc-700'}`}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2">
                {spells.map(spell => (
                  <div 
                    key={spell.id} 
                    className="flex flex-col p-3 rounded-lg bg-zinc-950/50 border border-zinc-800/30 hover:border-indigo-900/50 hover:bg-indigo-950/20 transition-all cursor-pointer group"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-bold text-zinc-200 group-hover:text-indigo-300 transition-colors">{spell.name}</span>
                      <span className="text-[10px] text-zinc-500 uppercase">{spell.castingTime}</span>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{spell.school} • {spell.range}</p>
                      {spell.damage && (
                        <span className="text-xs font-serif text-indigo-400 bg-indigo-950/50 px-2 py-0.5 rounded border border-indigo-900/50">
                          {spell.damage}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}

