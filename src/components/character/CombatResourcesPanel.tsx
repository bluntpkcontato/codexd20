"use client";

import React from "react";
import { Scroll, Sparkles } from "lucide-react";
import { 
  DND_METAMAGIC, DND_INVOCATIONS, DND_PACT_BOONS, 
  DND_INFUSIONS, DND_RUNES, DND_FAVORED_ENEMIES, 
  DND_FAVORED_TERRAINS, DND_HUNTER_FEATURES, DND_MANEUVERS
} from "@/utils/dndMath";

interface CombatResourcesPanelProps {
  character: any;
  level: number;
  charClass: string;
  stats: any;
  saveCharacterChanges: (changes: any) => void;
  setTab: (tab: any) => void;
  profBonus: number;
  calcMod: (score: number) => number;
  setRollLog: (cb: (p: any[]) => any[]) => void;
  
  // Battle Master
  superiorityDice: number;
  setSuperiorityDice: (val: number) => void;
  maxSuperiorityDice: number;

  // Sorcerer
  sorceryPoints: number;
  setSorceryPoints: (val: number) => void;
  maxSorceryPoints: number;

  // Monk
  kiPoints: number;
  setKiPoints: (val: number) => void;
  maxKiPoints: number;

  // Bard
  bardicInspirations: number;
  setBardicInspirations: (val: number) => void;
  maxBardicInspirations: number;

  // Cleric/Paladin
  channelDivinity: number;
  setChannelDivinity: (val: number) => void;
  maxChannelDivinity: number;

  // Druid
  wildShapes: number;
  setWildShapes: (val: number) => void;
  maxWildShapes: number;
}

export default function CombatResourcesPanel({
  character,
  level,
  charClass,
  stats,
  saveCharacterChanges,
  setTab,
  profBonus,
  calcMod,
  setRollLog,
  
  superiorityDice,
  setSuperiorityDice,
  maxSuperiorityDice,

  sorceryPoints,
  setSorceryPoints,
  maxSorceryPoints,

  kiPoints,
  setKiPoints,
  maxKiPoints,

  bardicInspirations,
  setBardicInspirations,
  maxBardicInspirations,

  channelDivinity,
  setChannelDivinity,
  maxChannelDivinity,

  wildShapes,
  setWildShapes,
  maxWildShapes,
}: CombatResourcesPanelProps) {
  const subName = character?.subclass || character?.stats?.subclass || "";
  const subNameClean = subName.toLowerCase();

  const isBattleMaster = charClass === "Guerreiro" && (
    subNameClean.includes("batalha") || subNameClean.includes("manobra") || 
    subNameClean.includes("battle") || subNameClean.includes("mestre")
  );
  
  const isRuneKnight = charClass === "Guerreiro" && (
    subNameClean.includes("runa") || subNameClean.includes("rune") || 
    subNameClean.includes("rúnico") || subNameClean.includes("runico")
  );

  const isDraconicSorcerer = charClass === "Feiticeiro" && (
    subNameClean.includes("dracôn") || subNameClean.includes("dracon") || 
    subNameClean.includes("dragon")
  );

  const isSwordsBard = charClass === "Bardo" && (
    subNameClean.includes("espada") || subNameClean.includes("sword")
  );

  const isStarsDruid = charClass === "Druida" && (
    subNameClean.includes("estrela") || subNameClean.includes("star")
  );

  const isArmorerArtificer = charClass === "Artífice" && (
    subNameClean.includes("armeiro") || subNameClean.includes("armorer")
  );

  const isArtilleristArtificer = charClass === "Artífice" && (
    subNameClean.includes("artilheiro") || subNameClean.includes("artillerist")
  );

  const isHunterRanger = charClass === "Patrulheiro" && (
    subNameClean.includes("caçador") || subNameClean.includes("cacador") || 
    subNameClean.includes("hunter")
  );

  const hasAnyResource = 
    isBattleMaster || (isRuneKnight && level >= 3) || 
    (charClass === "Feiticeiro" && level >= 2) || 
    (charClass === "Monge" && level >= 2) || 
    (charClass === "Bardo" && maxBardicInspirations > 0) || 
    ((charClass === "Clérigo" || charClass === "Paladino") && maxChannelDivinity > 0) || 
    ((charClass === "Druida") && maxWildShapes > 0) || 
    (charClass === "Mago") || 
    (charClass === "Bruxo" && level >= 2) || 
    (charClass === "Artífice" && level >= 2) || 
    (charClass === "Patrulheiro");

  if (!hasAnyResource) return null;

  return (
    <div className="space-y-4">
      <p className="text-xs text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5 text-primary" />
        Recursos de Classe & Habilidades
      </p>

      <div className="space-y-4">
        {/* Battle Master Maneuvers & Superiority Dice */}
        {isBattleMaster && (() => {
          const supDie = level >= 18 ? 12 : level >= 10 ? 10 : 8;
          return (
          <div className="rounded-2xl p-4 border border-[#9c8033]/30 bg-black/40 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-bold text-primary">Dados de Superioridade (d{supDie})</p>
                <p className="text-[10px] text-gray-500">Mestre de Batalha • Restantes: {superiorityDice} / {maxSuperiorityDice}</p>
              </div>
              <div className="flex items-center gap-1">
                {[...Array(maxSuperiorityDice)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      const newDiceVal = i < superiorityDice ? i : i + 1;
                      setSuperiorityDice(newDiceVal);
                      saveCharacterChanges({ stats: { superiorityDice: newDiceVal } });
                    }}
                    className={`w-6 h-6 rounded border text-[10px] font-bold flex items-center justify-center transition-colors ${
                      i < superiorityDice ? "bg-primary text-black border-primary" : "bg-transparent text-gray-500 border-gray-600"
                    }`}
                  >
                    d{supDie}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="space-y-2 border-t border-white/5 pt-3">
              <p className="text-xs text-gray-400 font-bold">Manobras Conhecidas</p>
              {(!character.stats?.selectedManeuvers || character.stats.selectedManeuvers.length === 0) ? (
                <div className="text-center py-2 text-xs text-gray-500 italic">
                  Nenhuma manobra selecionada ainda.<br />
                  <button onClick={() => setTab("talentos")} className="mt-1 text-primary hover:underline font-bold">Escolher Manobras na aba de Talentos</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2">
                  {character.stats.selectedManeuvers.map((manName: string, idx: number) => {
                    const details = (DND_MANEUVERS as any[] | undefined)?.find((m: any) => m.name === manName);
                    return (
                      <div key={idx} className="p-2.5 rounded-xl border border-white/5 bg-black/20 text-xs flex justify-between items-center gap-2">
                        <div className="text-xs">
                          <p className="font-bold text-white">{manName}</p>
                          {details && <p className="text-gray-500 text-[10px] leading-snug mt-0.5">{details.desc}</p>}
                        </div>
                        <button
                          onClick={() => {
                            if (superiorityDice <= 0) {
                              alert("Sem dados de superioridade disponíveis! Faça um descanso curto.");
                              return;
                            }
                            const newDiceVal = superiorityDice - 1;
                            setSuperiorityDice(newDiceVal);
                            saveCharacterChanges({ stats: { superiorityDice: newDiceVal } });
                            const rollVal = Math.floor(Math.random() * supDie) + 1;
                            setRollLog(p => [{ label: `Manobra Usada: ${manName}`, result: rollVal, modifier: 0, sides: supDie, total: rollVal, isCrit: false, isFail: false, breakdown: `Rolagem d${supDie}: +${rollVal} no ataque ou dano` }, ...p]);
                          }}
                          className="px-2.5 py-1 bg-primary/10 border border-primary/20 hover:bg-primary/25 rounded text-[10px] font-bold text-primary transition-all shrink-0"
                        >
                          Usar d{supDie}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
          );
        })()}

        {/* Rune Knight Runes */}
        {isRuneKnight && level >= 3 && (
          <div className="rounded-2xl p-4 border border-blue-500/30 bg-black/40 space-y-4">
            <p className="text-sm font-bold text-blue-400">Runas Ativas (Cavaleiro Rúnico)</p>
            <div className="space-y-2">
              {(!character.stats?.selectedRunes || character.stats.selectedRunes.length === 0) ? (
                <div className="text-center py-4 text-xs text-gray-500 italic">
                  Nenhuma runa selecionada ainda.<br />
                  <button onClick={() => setTab("talentos")} className="mt-2 text-primary hover:underline font-bold">Selecionar Runas na aba de Talentos</button>
                </div>
              ) : (
                (character.stats?.selectedRunes || []).map((runeName: string, idx: number) => {
                  const details = DND_RUNES.find(r => r.name === runeName);
                  const isUsed = (character.stats?.usedRunes || []).includes(runeName);
                  return (
                    <div key={idx} className="p-2.5 rounded-xl border border-white/5 bg-black/20 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                      <div className="text-xs">
                        <p className={`font-bold ${isUsed ? "text-gray-500 line-through" : "text-blue-300"}`}>{runeName}</p>
                        {details && <p className="text-gray-500 text-[10px] leading-snug mt-0.5">{details.desc}</p>}
                      </div>
                      <button
                        onClick={() => {
                          const currentUsed = character.stats?.usedRunes || [];
                          if (currentUsed.includes(runeName)) {
                            const nextUsed = currentUsed.filter((r: string) => r !== runeName);
                            saveCharacterChanges({ stats: { usedRunes: nextUsed } });
                          } else {
                            const nextUsed = [...currentUsed, runeName];
                            saveCharacterChanges({ stats: { usedRunes: nextUsed } });
                            const label = `Ativou Runa: ${runeName}`;
                            if (runeName.includes("Fogo")) {
                              const r1 = Math.floor(Math.random() * 6) + 1;
                              const r2 = Math.floor(Math.random() * 6) + 1;
                              setRollLog(p => [{ label: `Dano da Runa do Fogo`, result: r1+r2, modifier: 0, sides: 6, total: r1+r2, isCrit: false, isFail: false, breakdown: `${r1} + ${r2} fogo` }, ...p]);
                            } else {
                              setRollLog(p => [{ label, result: 0, modifier: 0, sides: 0, total: 0, isCrit: false, isFail: false }, ...p]);
                            }
                          }
                        }}
                        className={`self-start sm:self-auto px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                          isUsed 
                            ? "bg-gray-800/80 text-gray-500 border-gray-700" 
                            : "bg-blue-600/20 border-blue-500/40 text-blue-300 hover:bg-blue-600/30"
                        }`}
                      >
                        {isUsed ? "Resetar" : "Invocar"}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Sorcerer Sorcery Points & Metamagic */}
        {charClass === "Feiticeiro" && level >= 2 && (
          <div className="rounded-2xl p-4 border border-[#8b5cf6]/30 bg-black/40 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-bold text-violet-400">Pontos de Feitiçaria</p>
                <p className="text-[10px] text-gray-500">Recurso de Feiticeiro • Restantes: {sorceryPoints} / {maxSorceryPoints}</p>
              </div>
              <div className="flex items-center gap-1">
                {[...Array(maxSorceryPoints)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      const newPts = i < sorceryPoints ? i : i + 1;
                      setSorceryPoints(newPts);
                      saveCharacterChanges({ stats: { sorceryPoints: newPts } });
                    }}
                    className={`w-5 h-5 rounded-full border text-[9px] font-bold flex items-center justify-center transition-colors ${
                      i < sorceryPoints ? "bg-violet-500 text-white border-violet-500" : "bg-transparent text-gray-500 border-gray-600"
                    }`}
                  >
                    
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 border-t border-white/5 pt-3">
              <p className="text-xs text-gray-400 font-bold">Metamagas Disponíveis</p>
              {(!character.stats?.selectedMetamagic || character.stats.selectedMetamagic.length === 0) ? (
                <div className="text-center py-4 text-xs text-gray-500 italic">
                  Nenhuma metamagia selecionada ainda.<br />
                  <button onClick={() => setTab("talentos")} className="mt-2 text-violet-400 hover:underline font-bold">Escolher Metamagias na aba de Talentos</button>
                </div>
              ) : (
                DND_METAMAGIC.filter(m => (character.stats?.selectedMetamagic || []).includes(m.name)).map((meta, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl border border-white/5 bg-black/20 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                    <div className="text-xs">
                      <p className="font-bold text-white">{meta.name}</p>
                      <p className="text-gray-500 text-[10px] leading-snug">{meta.desc}</p>
                    </div>
                    <button
                      onClick={() => {
                        const cost = meta.cost || 1;
                        if (sorceryPoints < cost) {
                          alert(`Pontos de Feitiçaria insuficientes! Esta metamagia custa ${cost} PFs.`);
                          return;
                        }
                        const newPts = sorceryPoints - cost;
                        setSorceryPoints(newPts);
                        saveCharacterChanges({ stats: { sorceryPoints: newPts } });
                        setRollLog(p => [{ label: `Metamagia Usada: ${meta.name}`, result: cost, modifier: 0, sides: 0, total: cost, isCrit: false, isFail: false, breakdown: `Gasto de ${cost} Pontos de Feitiçaria` }, ...p]);
                      }}
                      className="self-start sm:self-auto px-3 py-1.5 bg-violet-600/20 border border-violet-500/40 text-violet-300 hover:bg-violet-600/30 rounded-lg text-xs font-bold transition-all"
                    >
                      Usar ({meta.cost || 1} PF)
                    </button>
                  </div>
                ))
              )}
            </div>

            {isDraconicSorcerer && character.stats?.draconicElement && (
              <div className="border-t border-white/5 pt-3 p-3 bg-purple-500/5 border border-purple-500/20 rounded-xl text-xs space-y-1">
                <p className="font-bold text-purple-300">Linhagem Dracônica: {character.stats.draconicElement}</p>
                <p className="text-[10px] text-gray-500 leading-snug">Você tem resistência ao dano elemental correspondente e soma seu modificador de Carisma ao dano de magias desse tipo.</p>
              </div>
            )}
          </div>
        )}

        {/* Monk Ki Points */}
        {charClass === "Monge" && level >= 2 && (
          <div className="rounded-2xl p-4 border border-amber-500/30 bg-black/40 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-bold text-amber-400">Pontos de Ki</p>
                <p className="text-[10px] text-gray-500">Recurso de Monge • Restantes: {kiPoints} / {maxKiPoints}</p>
              </div>
              <div className="flex items-center gap-1 max-w-[200px] flex-wrap justify-end">
                {[...Array(maxKiPoints)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      const newKi = i < kiPoints ? i : i + 1;
                      setKiPoints(newKi);
                      saveCharacterChanges({ stats: { kiPoints: newKi } });
                    }}
                    className={`w-3.5 h-3.5 rounded border transition-colors ${
                      i < kiPoints ? "bg-amber-500 border-amber-400" : "bg-transparent border-gray-600"
                    }`}
                  />
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border-t border-white/5 pt-3">
              {[
                { name: "Defesa Paciente", cost: 1, desc: "Ação bônus de Esquivar (Dodge)." },
                { name: "Passo do Vento", cost: 1, desc: "Ação bônus de Desengajar/Correr, dobra distância de salto." },
                { name: "Rajada de Golpes", cost: 1, desc: "Faz dois ataques desarmados como ação bônus após ataque." },
                { name: "Golpe Atordoador", cost: 1, desc: "Ao atingir corpo-a-corpo, alvo faz TR de CON ou fica Atordoado até fim do seu próximo turno." }
              ].map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    if (kiPoints < item.cost) {
                      alert("Pontos de Ki insuficientes!");
                      return;
                    }
                    const newKi = kiPoints - item.cost;
                    setKiPoints(newKi);
                    saveCharacterChanges({ stats: { kiPoints: newKi } });
                    setRollLog(p => [{ label: `Habilidade de Ki: ${item.name}`, result: item.cost, modifier: 0, sides: 0, total: item.cost, isCrit: false, isFail: false }, ...p]);
                  }}
                  className="p-2.5 text-left rounded-xl border border-white/5 bg-black/20 hover:bg-amber-500/10 hover:border-amber-500/30 transition-all text-xs flex flex-col gap-0.5"
                >
                  <span className="font-bold text-white flex justify-between w-full"><span>{item.name}</span> <span className="text-amber-400">{item.cost} Ki</span></span>
                  <span className="text-[10px] text-gray-500 leading-snug">{item.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Bardic Inspiration */}
        {charClass === "Bardo" && maxBardicInspirations > 0 && (
          <div className="rounded-2xl p-4 border border-purple-500/30 bg-black/40 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-bold text-purple-400">Inspiração Bárdica</p>
                <p className="text-[10px] text-gray-500">Recurso de Bardo • Restantes: {bardicInspirations} / {maxBardicInspirations}</p>
              </div>
              <div className="flex items-center gap-1">
                {[...Array(maxBardicInspirations)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      const newIns = i < bardicInspirations ? i : i + 1;
                      setBardicInspirations(newIns);
                      saveCharacterChanges({ stats: { bardicInspirations: newIns } });
                    }}
                    className={`w-5 h-5 rounded-full border text-[9px] font-bold flex items-center justify-center transition-colors ${
                      i < bardicInspirations ? "bg-purple-500 text-white border-purple-500" : "bg-transparent text-gray-500 border-gray-600"
                    }`}
                  >
                    
                  </button>
                ))}
              </div>
            </div>
            
            <div className="border-t border-white/5 pt-3 flex justify-between items-center">
              <p className="text-xs text-gray-400">Dado de Inspiração: <span className="font-bold text-purple-400">d{level >= 15 ? 12 : level >= 10 ? 10 : level >= 5 ? 8 : 6}</span></p>
              <button
                onClick={() => {
                  if (bardicInspirations <= 0) {
                    alert("Sem Inspirações Bárdicas disponíveis!");
                    return;
                  }
                  const newIns = bardicInspirations - 1;
                  setBardicInspirations(newIns);
                  saveCharacterChanges({ stats: { bardicInspirations: newIns } });
                  const die = level >= 15 ? 12 : level >= 10 ? 10 : level >= 5 ? 8 : 6;
                  setRollLog(p => [{ label: `Inspiração Bárdica concedida`, result: die, modifier: 0, sides: die, total: die, isCrit: false, isFail: false, breakdown: `Usa um d${die} em ataque, perícia ou TR` }, ...p]);
                }}
                className="px-3 py-1.5 bg-purple-600/20 border border-purple-500/40 text-purple-300 hover:bg-purple-600/30 rounded-lg text-xs font-bold transition-all"
              >
                Conceder d{level >= 15 ? 12 : level >= 10 ? 10 : level >= 5 ? 8 : 6}
              </button>
            </div>

            {isSwordsBard && (
              <div className="border-t border-white/5 pt-3 space-y-2">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Floresceres Marcias (College of Swords)</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { name: "Fl. Defensivo", desc: "Dano + CA" },
                    { name: "Fl. Cortante", desc: "Ataque duplo" },
                    { name: "Fl. Empurrador", desc: "Dano + empurrão" }
                  ].map((fl) => (
                    <button
                      key={fl.name}
                      onClick={() => {
                        if (bardicInspirations <= 0) {
                          alert("Sem Inspirações Bárdicas disponíveis!");
                          return;
                        }
                        const newIns = bardicInspirations - 1;
                        setBardicInspirations(newIns);
                        saveCharacterChanges({ stats: { bardicInspirations: newIns } });
                        const die = level >= 15 ? 12 : level >= 10 ? 10 : level >= 5 ? 8 : 6;
                        const rollVal = Math.floor(Math.random() * die) + 1;
                        setRollLog(p => [{ label: `Bardo: ${fl.name}`, result: rollVal, modifier: 0, sides: die, total: rollVal, isCrit: false, isFail: false, breakdown: `Rolagem d${die}: +${rollVal} de dano extra` }, ...p]);
                      }}
                      className="p-2 text-left rounded-xl border border-pink-500/20 bg-pink-500/5 hover:bg-pink-500/10 text-xs flex flex-col gap-0.5"
                    >
                      <span className="font-bold text-pink-300">{fl.name}</span>
                      <span className="text-[9px] text-gray-500 leading-snug">{fl.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Cleric/Paladin Channel Divinity */}
        {(charClass === "Clérigo" || charClass === "Paladino") && maxChannelDivinity > 0 && (
          <div className="rounded-2xl p-4 border border-yellow-500/30 bg-black/40 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-bold text-yellow-400">Canalizar Divindade</p>
                <p className="text-[10px] text-gray-500">Recurso Divino • Restantes: {channelDivinity} / {maxChannelDivinity}</p>
              </div>
              <div className="flex items-center gap-1">
                {[...Array(maxChannelDivinity)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      const newDiv = i < channelDivinity ? i : i + 1;
                      setChannelDivinity(newDiv);
                      saveCharacterChanges({ stats: { channelDivinity: newDiv } });
                    }}
                    className={`w-5 h-5 rounded-full border text-[9px] font-bold flex items-center justify-center transition-colors ${
                      i < channelDivinity ? "bg-yellow-500 text-black border-yellow-500" : "bg-transparent text-gray-500 border-gray-600"
                    }`}
                  >
                    
                  </button>
                ))}
              </div>
            </div>
            
            <div className="border-t border-white/5 pt-3 flex justify-between items-center">
              <p className="text-xs text-gray-400">Expulse mortos-vivos ou invoque a ira do seu juramento/divindade.</p>
              <button
                onClick={() => {
                  if (channelDivinity <= 0) {
                    alert("Sem canalizações divinas disponíveis!");
                    return;
                  }
                  const newDiv = channelDivinity - 1;
                  setChannelDivinity(newDiv);
                  saveCharacterChanges({ stats: { channelDivinity: newDiv } });
                  setRollLog(p => [{ label: `Canalizou Divindade`, result: 1, modifier: 0, sides: 0, total: 1, isCrit: false, isFail: false }, ...p]);
                }}
                className="px-3 py-1.5 bg-yellow-600/20 border border-yellow-500/40 text-yellow-300 hover:bg-yellow-600/30 rounded-lg text-xs font-bold transition-all"
              >
                Canalizar Divindade
              </button>
            </div>
          </div>
        )}

        {/* Druid Wild Shape */}
        {charClass === "Druida" && maxWildShapes > 0 && (
          <div className="rounded-2xl p-4 border border-green-500/30 bg-black/40 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-bold text-green-400">Forma Selvagem</p>
                <p className="text-[10px] text-gray-500">Recurso de Druida • Restantes: {wildShapes} / {maxWildShapes}</p>
              </div>
              <div className="flex items-center gap-1">
                {[...Array(maxWildShapes)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      const newShape = i < wildShapes ? i : i + 1;
                      setWildShapes(newShape);
                      saveCharacterChanges({ stats: { wildShapes: newShape } });
                    }}
                    className={`w-5 h-5 rounded-full border text-[9px] font-bold flex items-center justify-center transition-colors ${
                      i < wildShapes ? "bg-green-500 text-black border-green-500" : "bg-transparent text-gray-500 border-gray-600"
                    }`}
                  >
                    
                  </button>
                ))}
              </div>
            </div>
            
            <div className="border-t border-white/5 pt-3 flex justify-between items-center">
              <p className="text-xs text-gray-400">Transforme-se em uma fera selvagem. Recupera em descansos curtos/longos.</p>
              <button
                onClick={() => {
                  if (wildShapes <= 0) {
                    alert("Sem Formas Selvagens disponíveis!");
                    return;
                  }
                  const newShape = wildShapes - 1;
                  setWildShapes(newShape);
                  saveCharacterChanges({ stats: { wildShapes: newShape } });
                  setRollLog(p => [{ label: `Transformou-se em Fera (Forma Selvagem)`, result: 1, modifier: 0, sides: 0, total: 1, isCrit: false, isFail: false }, ...p]);
                }}
                className="px-3 py-1.5 bg-green-600/20 border border-green-500/40 text-green-300 hover:bg-green-600/30 rounded-lg text-xs font-bold transition-all"
              >
                Assumir Forma
              </button>
            </div>
          </div>
        )}

        {/* Wizard Arcane Recovery */}
        {charClass === "Mago" && (
          <div className="rounded-2xl p-4 border border-blue-500/30 bg-black/40 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-bold text-blue-400">Recuperação Arcana</p>
                <p className="text-[10px] text-gray-500">Recurso de Mago • 1 por Descanso Longo</p>
              </div>
              <button
                onClick={() => {
                  const used = character?.stats?.arcaneRecoveryUsed || false;
                  saveCharacterChanges({ stats: { arcaneRecoveryUsed: !used } });
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                  character?.stats?.arcaneRecoveryUsed 
                    ? "bg-gray-800/80 text-gray-500 border-gray-700" 
                    : "bg-blue-600/20 border-blue-500/40 text-blue-300 hover:bg-blue-600/30"
                }`}
              >
                {character?.stats?.arcaneRecoveryUsed ? "Esgotado" : "Disponível"}
              </button>
            </div>
            <p className="text-[10px] text-gray-500 leading-snug">Uma vez por dia durante um descanso curto, você pode recuperar slots de magia gastos. Níveis totais de slots recuperados devem ser menores ou iguais a {Math.ceil(level / 2)} (máximo nível 5).</p>
          </div>
        )}

        {/* Warlock Eldritch Invocations */}
        {charClass === "Bruxo" && level >= 2 && (
          <div className="rounded-2xl p-4 border border-indigo-500/30 bg-black/40 space-y-3 text-left">
            <p className="text-sm font-bold text-indigo-400">Invocações Místicas</p>
            <div className="space-y-2 border-t border-white/5 pt-3">
              {(!character?.stats?.selectedInvocations || character.stats.selectedInvocations.length === 0) ? (
                <div className="text-center py-2 text-xs text-gray-500 italic">
                  Nenhuma invocação selecionada.<br />
                  <button onClick={() => setTab("talentos")} className="mt-1 text-indigo-400 hover:underline font-bold">Escolher Invocações na aba de Talentos</button>
                </div>
              ) : (
                (character.stats?.selectedInvocations || []).map((invName: string, idx: number) => {
                  const details = DND_INVOCATIONS.find(i => i.name === invName);
                  return (
                    <div key={idx} className="p-2.5 rounded-xl border border-white/5 bg-black/20 text-xs">
                      <p className="font-bold text-white">{invName}</p>
                      {details && <p className="text-gray-500 text-[10px] leading-snug mt-0.5">{details.desc}</p>}
                    </div>
                  );
                })
              )}
            </div>

            {character?.stats?.pactBoon && (
              <div className="border-t border-white/5 pt-3 p-2.5 rounded-xl border border-indigo-500/20 bg-indigo-500/5 text-xs">
                <p className="font-bold text-indigo-300">Dádiva do Pacto: {character.stats.pactBoon}</p>
              </div>
            )}

            {subNameClean.includes("hexblade") && (
              <div className="border-t border-white/5 pt-3 flex justify-between items-center text-xs">
                <div>
                  <p className="font-bold text-purple-300">Maldição do Hexblade</p>
                  <p className="text-[9px] text-gray-500">Adicione bônus de proficiência ao dano contra o alvo e crit em 19-20.</p>
                </div>
                <button
                  onClick={() => {
                    const active = character?.stats?.hexbladeCurseActive || false;
                    saveCharacterChanges({ stats: { hexbladeCurseActive: !active } });
                    setRollLog(p => [{ label: active ? "Removeu Maldição do Hexblade" : "Ativou Maldição do Hexblade no alvo", result: 0, modifier: 0, sides: 0, total: 0, isCrit: false, isFail: false }, ...p]);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                    character?.stats?.hexbladeCurseActive 
                      ? "bg-purple-600 text-white border-purple-500" 
                      : "bg-purple-950/40 border-purple-500/30 text-purple-300 hover:bg-purple-500/10"
                  }`}
                >
                  {character?.stats?.hexbladeCurseActive ? "Ativa" : "Ativar"}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Artificer Infusions */}
        {charClass === "Artífice" && level >= 2 && (
          <div className="rounded-2xl p-4 border border-emerald-500/30 bg-black/40 space-y-3 text-left">
            <p className="text-sm font-bold text-emerald-400">Infusões Ativas</p>
            <div className="space-y-2 border-t border-white/5 pt-3">
              {(!character?.stats?.selectedInfusions || character.stats.selectedInfusions.length === 0) ? (
                <div className="text-center py-2 text-xs text-gray-500 italic">
                  Nenhuma infusão selecionada.<br />
                  <button onClick={() => setTab("talentos")} className="mt-1 text-emerald-400 hover:underline font-bold">Escolher Infusões na aba de Talentos</button>
                </div>
              ) : (
                (character.stats?.selectedInfusions || []).map((infName: string, idx: number) => {
                  const details = DND_INFUSIONS.find(i => i.name === infName);
                  return (
                    <div key={idx} className="p-2.5 rounded-xl border border-white/5 bg-black/20 text-xs">
                      <p className="font-bold text-white">{infName}</p>
                      {details && <p className="text-gray-500 text-[10px] leading-snug mt-0.5">{details.desc}</p>}
                    </div>
                  );
                })
              )}
            </div>

            {isArmorerArtificer && (
              <div className="border-t border-white/5 pt-3 space-y-2 text-xs animate-in fade-in">
                <p className="font-bold text-emerald-400">Modelo de Armadura: {character.stats?.armorerModel || "Nenhum"}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const intMod = calcMod(stats.INT);
                      const hit = intMod + profBonus;
                      if (character?.stats?.armorerModel === "Guardião (Guardian)") {
                        const dmg = Math.floor(Math.random() * 8) + 1;
                        setRollLog(p => [{ label: "Punhos de Trovão (Ataque)", result: dmg, modifier: intMod, sides: 8, total: dmg + intMod, isCrit: false, isFail: false, breakdown: `${dmg} + ${intMod} int` }, ...p]);
                      } else if (character?.stats?.armorerModel === "Infiltrador (Infiltrator)") {
                        const dmg = Math.floor(Math.random() * 6) + 1;
                        setRollLog(p => [{ label: "Canhão de Raio (Ataque)", result: dmg, modifier: intMod, sides: 6, total: dmg + intMod, isCrit: false, isFail: false, breakdown: `${dmg} + ${intMod} int` }, ...p]);
                      } else {
                        alert("Selecione o modelo da armadura arcana na aba de Talentos!");
                      }
                    }}
                    className="px-2.5 py-1.5 bg-emerald-600/20 border border-emerald-500/30 hover:bg-emerald-600/30 rounded-lg text-xs font-bold text-emerald-300 transition-all flex-1 text-center"
                  >
                    Atacar com Armadura
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Ranger Favored Enemies & Terrains */}
        {charClass === "Patrulheiro" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl p-4 border border-emerald-500/20 bg-black/40 space-y-2 text-left">
              <p className="text-xs font-bold text-emerald-400">Inimigos Favoritos</p>
              <div className="space-y-1.5">
                {(!character?.stats?.selectedFavoredEnemies || character.stats.selectedFavoredEnemies.length === 0) ? (
                  <p className="text-[10px] text-gray-500 italic">Nenhum inimigo selecionado.</p>
                ) : (
                  (character.stats?.selectedFavoredEnemies || []).map((name: string) => (
                    <div key={name} className="px-2 py-1 rounded bg-black/20 text-[10px] text-white border border-white/5">{name}</div>
                  ))
                )}
              </div>
            </div>
            
            <div className="rounded-2xl p-4 border border-emerald-500/20 bg-black/40 space-y-2 text-left">
              <p className="text-xs font-bold text-emerald-400">Explorador Natural</p>
              <div className="space-y-1.5">
                {(!character?.stats?.selectedFavoredTerrains || character.stats.selectedFavoredTerrains.length === 0) ? (
                  <p className="text-[10px] text-gray-500 italic">Nenhum terreno selecionado.</p>
                ) : (
                  (character.stats?.selectedFavoredTerrains || []).map((name: string) => (
                    <div key={name} className="px-2 py-1 rounded bg-black/20 text-[10px] text-white border border-white/5">{name}</div>
                  ))
                )}
              </div>
            </div>

            {isHunterRanger && character?.stats?.hunterFeature && (
              <div className="col-span-1 sm:col-span-2 border-t border-white/5 pt-3 p-2 bg-emerald-500/5 border border-emerald-500/20 rounded-xl text-xs text-left animate-in fade-in">
                <p className="font-bold text-emerald-300">Habilidade de Caçador: {character.stats.hunterFeature}</p>
                <p className="text-[9px] text-gray-500 mb-2">{DND_HUNTER_FEATURES.find(hf => hf.name === character.stats.hunterFeature)?.desc || ""}</p>
                {character.stats.hunterFeature.includes("Colossos") && (
                  <button
                    onClick={() => {
                      const d = Math.floor(Math.random() * 8) + 1;
                      setRollLog(p => [{ label: "Matador de Colossos (+1d8 dano extra)", result: d, modifier: 0, sides: 8, total: d, isCrit: false, isFail: false }, ...p]);
                    }}
                    className="w-full py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 rounded text-[10px] font-bold text-emerald-300 transition-all text-center"
                  >
                    Rolar +1d8 de Dano
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
