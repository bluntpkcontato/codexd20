import React, { useState } from 'react';
import { Shield, Heart, Zap, Sword, Crosshair, Brain, Eye, MessageCircle, Star, Sparkles } from 'lucide-react';
import { Character } from '../../types/dnd';
import { mockBarbarian, mockWizard } from '../../data/mockCharacters';
import CombatActions from './CombatActions';
import SpellcastingPanel from './SpellcastingPanel';
import RestControls from './RestControls';

// For demonstration, you can toggle between the mock characters.
const ICONS: Record<string, React.ElementType> = {
  FOR: Sword,
  DES: Crosshair,
  CON: Heart,
  INT: Brain,
  SAB: Eye,
  CAR: MessageCircle,
};

export default function DarkFantasySheet() {
  const [character, setCharacter] = useState<Character>(mockBarbarian);
  const [activeTab, setActiveTab] = useState<'combat' | 'spells' | 'features'>('combat');

  const hasSpells = !!character.spellcasting;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-300 p-4 md:p-8 font-sans selection:bg-zinc-800">
      
      {/* Dev Toggle (Temp for viewing different classes) */}
      <div className="max-w-6xl mx-auto mb-4 flex gap-4">
        <button onClick={() => setCharacter(mockBarbarian)} className={`px-4 py-2 text-xs uppercase tracking-widest border rounded ${character.id === 'char_1' ? 'border-amber-500 text-amber-500' : 'border-zinc-800 text-zinc-500 hover:border-zinc-600'}`}>Testar Bárbaro</button>
        <button onClick={() => setCharacter(mockWizard)} className={`px-4 py-2 text-xs uppercase tracking-widest border rounded ${character.id === 'char_2' ? 'border-indigo-500 text-indigo-500' : 'border-zinc-800 text-zinc-500 hover:border-zinc-600'}`}>Testar Mago</button>
      </div>

      {/* ─── GRID PRINCIPAL ─── */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* ─── HEADER (Topo / Span 12) ─── */}
        <header className="md:col-span-12 bg-zinc-900 border border-zinc-800 rounded-lg p-6 shadow-2xl flex flex-col md:flex-row justify-between items-start md:items-end gap-6 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
          
          <div className="relative z-10">
            <h1 className="text-4xl md:text-5xl font-serif text-zinc-100 tracking-tight uppercase mb-2 group-hover:text-white transition-colors">{character.name}</h1>
            <div className="flex flex-wrap gap-4 text-sm font-medium tracking-widest text-zinc-500 uppercase">
              <span>{character.race}</span>
              <span>•</span>
              <span className="text-zinc-300">{character.dndClass}</span>
              {character.subclass && (
                <>
                  <span>•</span>
                  <span>{character.subclass}</span>
                </>
              )}
              <span>•</span>
              <span className="text-zinc-300">Nível {character.level}</span>
            </div>
          </div>

          <div className="relative z-10 w-full md:w-64 space-y-2">
            <div className="flex justify-between text-xs font-bold tracking-widest text-zinc-500 uppercase">
              <span>Experiência</span>
              <span>{character.xp} / {character.nextLevelXp}</span>
            </div>
            <div className="h-1.5 w-full bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
              <div className="h-full bg-zinc-500 rounded-full transition-all duration-1000" style={{ width: `${(character.xp / character.nextLevelXp) * 100}%` }} />
            </div>
          </div>
        </header>

        {/* ─── SIDEBAR ESQUERDA (Atributos e Rest / Span 4) ─── */}
        <aside className="md:col-span-4 flex flex-col gap-6">
          
          {/* Rest Controls */}
          <RestControls character={character} />

          {/* Proficiência */}
          <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800/50 rounded-lg p-5 shadow-2xl flex items-center gap-4 hover:border-zinc-700 transition-colors">
            <div className="w-12 h-12 rounded-full border border-zinc-700 bg-zinc-950 flex items-center justify-center shadow-inner relative overflow-hidden">
              <Star className="w-5 h-5 text-zinc-400 absolute z-10" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest font-bold text-zinc-500">Bônus de</p>
              <p className="text-xl font-serif text-zinc-200">Proficiência <span className="text-zinc-400 ml-2">+{character.proficiencyBonus}</span></p>
            </div>
          </div>
          {/* Inspiração e Percepção Passiva */}
          <div className="grid grid-cols-2 gap-4">
            {/* Inspiração */}
            <div className={`border rounded-lg p-4 shadow-xl flex flex-col items-center justify-center transition-all cursor-pointer group ${character.inspiration ? 'bg-amber-950/30 border-amber-500/50 hover:bg-amber-900/40 shadow-[0_0_15px_rgba(245,158,11,0.15)]' : 'bg-zinc-900/40 border-zinc-800/50 hover:border-zinc-700'}`}>
              <Star className={`w-8 h-8 mb-2 transition-transform group-hover:scale-110 ${character.inspiration ? 'text-amber-400 fill-amber-400/20' : 'text-zinc-700'}`} />
              <p className={`text-xs uppercase tracking-widest font-bold ${character.inspiration ? 'text-amber-500' : 'text-zinc-600'}`}>Inspiração</p>
            </div>
            
            {/* Percepção Passiva */}
            <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800/50 rounded-lg p-4 shadow-xl flex flex-col items-center justify-center group hover:border-cyan-900/50 transition-colors">
              <Eye className="w-6 h-6 text-cyan-600/40 mb-1 group-hover:text-cyan-500/60 transition-colors" />
              <p className="text-3xl font-serif text-zinc-200">{character.passivePerception}</p>
              <p className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 mt-1">Percepção Pass.</p>
            </div>
          </div>
          {/* Atributos Principais */}
          <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800/50 rounded-lg p-6 shadow-2xl flex-1 hover:border-zinc-700 transition-colors">
            <h2 className="text-xs uppercase tracking-widest font-bold text-zinc-500 mb-6 border-b border-zinc-800/50 pb-2">Atributos</h2>
            
            <div className="flex flex-col gap-5">
              {Object.entries(character.abilities).map(([key, stat]) => {
                const Icon = ICONS[key];
                return (
                  <div key={key} className="relative flex items-center justify-between group cursor-default">
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400 transition-colors" />
                      <span className="text-sm font-bold tracking-wider text-zinc-400 uppercase group-hover:text-zinc-300 transition-colors">{stat.label}</span>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-zinc-600 font-mono">{stat.value}</span>
                      <div className="w-12 py-1 text-center bg-zinc-950 border border-zinc-800 rounded text-lg font-serif text-zinc-200 shadow-inner group-hover:border-zinc-600 group-hover:bg-zinc-900 transition-colors">
                        {stat.mod >= 0 ? `+${stat.mod}` : stat.mod}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Perícias */}
          <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800/50 rounded-lg p-6 shadow-2xl flex-1 hover:border-zinc-700 transition-colors">
            <h2 className="text-xs uppercase tracking-widest font-bold text-zinc-500 mb-6 border-b border-zinc-800/50 pb-2">Perícias (Proficiente)</h2>
            <div className="flex flex-col gap-2">
              {character.skills.filter(s => s.proficient).map((skill) => {
                const statMod = character.abilities[skill.ability].mod;
                const totalMod = statMod + character.proficiencyBonus;
                return (
                  <div key={skill.name} className="flex items-center justify-between p-2 rounded hover:bg-zinc-800/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-zinc-400 shadow-[0_0_8px_rgba(161,161,170,0.6)]" />
                      <span className="text-sm font-medium text-zinc-300">{skill.name}</span>
                      <span className="text-[10px] text-zinc-600 font-bold tracking-wider">({skill.ability})</span>
                    </div>
                    <span className="font-mono text-sm text-zinc-400">
                      {totalMod >= 0 ? `+${totalMod}` : totalMod}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

        </aside>

        {/* ─── PAINEL CENTRAL (Abas dinâmicas / Span 8) ─── */}
        <main className="md:col-span-8 flex flex-col gap-6">
          
          {/* Tabs Navigation */}
          <div className="flex gap-2 border-b border-zinc-800/50 pb-px">
            <button 
              onClick={() => setActiveTab('combat')}
              className={`px-6 py-3 text-xs uppercase tracking-widest font-bold border-b-2 transition-all ${activeTab === 'combat' ? 'border-red-500 text-red-500 bg-red-950/10' : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/30'}`}
            >
              Combate
            </button>
            {hasSpells && (
              <button 
                onClick={() => setActiveTab('spells')}
                className={`px-6 py-3 text-xs uppercase tracking-widest font-bold border-b-2 transition-all flex items-center gap-2 ${activeTab === 'spells' ? 'border-indigo-500 text-indigo-400 bg-indigo-950/10' : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/30'}`}
              >
                <Sparkles className="w-3 h-3" /> Magias
              </button>
            )}
            <button 
              onClick={() => setActiveTab('features')}
              className={`px-6 py-3 text-xs uppercase tracking-widest font-bold border-b-2 transition-all ${activeTab === 'features' ? 'border-emerald-500 text-emerald-400 bg-emerald-950/10' : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/30'}`}
            >
              Habilidades
            </button>
          </div>

          {/* Tab Content */}
          <div className="min-h-[500px]">
            {activeTab === 'combat' && <CombatActions character={character} />}
            {activeTab === 'spells' && hasSpells && <SpellcastingPanel character={character} />}
            {activeTab === 'features' && (
              <div className="flex flex-col gap-4">
                {character.features.map(feat => (
                  <div key={feat.id} className="p-5 rounded-xl border border-emerald-900/20 bg-emerald-950/10 backdrop-blur-xl shadow-lg hover:border-emerald-800/30 transition-all">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-serif text-emerald-100">{feat.name}</h3>
                      {feat.uses && (() => {
                        const u = feat.uses;
                        return (
                          <div className="flex gap-1">
                             {Array.from({ length: u.total }).map((_, i) => (
                              <div 
                                key={i} 
                                className={`w-3 h-3 rounded-sm border ${i < u.total - u.expended ? 'bg-emerald-500 border-emerald-400' : 'bg-zinc-950 border-zinc-700'}`}
                              />
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                    <p className="text-sm text-zinc-400 leading-relaxed">{feat.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </main>
      </div>
    </div>
  );
}
