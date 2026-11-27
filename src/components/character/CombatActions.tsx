import React from 'react';
import { Sword, Target, Shield, Zap } from 'lucide-react';
import { Character } from '../../types/dnd';

interface CombatActionsProps {
  character: Character;
}

export default function CombatActions({ character }: CombatActionsProps) {
  return (
    <div className="flex flex-col gap-6">
      
      {/* Armor, Initiative, Speed */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-zinc-800/50 bg-zinc-900/40 backdrop-blur-xl shadow-lg flex flex-col items-center justify-center relative overflow-hidden group">
          <Shield className="absolute -bottom-2 -right-2 w-16 h-16 text-zinc-800/30 rotate-12 transition-transform group-hover:scale-110" />
          <span className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 z-10 mb-1">Armadura</span>
          <span className="text-3xl font-serif text-zinc-200 z-10">{character.armorClass}</span>
        </div>
        
        <div className="p-4 rounded-xl border border-zinc-800/50 bg-zinc-900/40 backdrop-blur-xl shadow-lg flex flex-col items-center justify-center relative overflow-hidden group">
          <Zap className="absolute -bottom-2 -left-2 w-16 h-16 text-zinc-800/30 -rotate-12 transition-transform group-hover:scale-110" />
          <span className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 z-10 mb-1">Iniciativa</span>
          <span className="text-3xl font-serif text-zinc-200 z-10">{character.initiative >= 0 ? `+${character.initiative}` : character.initiative}</span>
        </div>

        <div className="p-4 rounded-xl border border-zinc-800/50 bg-zinc-900/40 backdrop-blur-xl shadow-lg flex flex-col items-center justify-center relative overflow-hidden group">
          <Target className="absolute -top-2 -right-2 w-16 h-16 text-zinc-800/30 transition-transform group-hover:rotate-45" />
          <span className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 z-10 mb-1">Deslocamento</span>
          <span className="text-3xl font-serif text-zinc-200 z-10">{character.speed}<span className="text-sm font-sans text-zinc-600 ml-1">m</span></span>
        </div>
      </div>

      {/* Weapons List */}
      <div className="p-5 rounded-xl border border-zinc-800/50 bg-zinc-900/40 backdrop-blur-xl shadow-2xl">
        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-zinc-800/50">
          <Sword className="w-4 h-4 text-zinc-500" />
          <h2 className="text-xs uppercase tracking-widest font-bold text-zinc-400">Armas e Ataques</h2>
        </div>

        <div className="flex flex-col gap-3">
          {character.weapons.map(weapon => (
            <div 
              key={weapon.id} 
              className="flex items-center justify-between p-3 rounded-lg bg-zinc-950/50 border border-zinc-800/30 hover:border-red-900/30 hover:bg-zinc-900/80 transition-all cursor-pointer group"
            >
              <div>
                <p className="text-sm font-bold text-zinc-200 group-hover:text-red-400 transition-colors">{weapon.name}</p>
                <div className="flex gap-2 text-[10px] text-zinc-500 mt-1 uppercase tracking-wider">
                  <span>{weapon.attackType}</span>
                  <span>•</span>
                  <span>{weapon.properties.join(', ')}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-4 text-right">
                <div className="flex flex-col items-center justify-center w-12 h-12 rounded bg-zinc-950 border border-zinc-800 group-hover:border-red-900/50 transition-colors">
                  <span className="text-xs text-zinc-500 mb-0.5">ATQ</span>
                  <span className="text-sm font-bold text-zinc-300">+{weapon.attackBonus}</span>
                </div>
                
                <div className="flex flex-col items-center justify-center w-16 h-12 rounded bg-zinc-950 border border-zinc-800 group-hover:border-red-900/50 transition-colors">
                  <span className="text-xs text-zinc-500 mb-0.5">DANO</span>
                  <span className="text-sm font-serif text-red-400">{weapon.damageDice}<span className="text-zinc-400">+{weapon.damageBonus}</span></span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
