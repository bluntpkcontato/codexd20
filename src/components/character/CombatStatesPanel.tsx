"use client";

import React from "react";
import { Sparkles, Activity } from "lucide-react";
import { 
  DND_TOTEMS, DND_BEAST_WEAPONS, DND_GIANT_ELEMENTS, 
  DND_STARRY_FORMS, DND_ARMORER_MODELS, DND_ARTILLERIST_CANNONS,
  getBarbarianRageBonus
} from "@/utils/dndMath";

interface CombatStatesPanelProps {
  character: any;
  charClass: string;
  stats: any;
  saveCharacterChanges: (changes: any) => void;
  level: number;
  profBonus: number;
  setRollLog: (cb: (p: any[]) => any[]) => void;
  
  // Barbarian Rage
  isRaging: boolean;
  setIsRaging: (val: boolean) => void;
  rageSlots: number;
  setRageSlots: (val: number) => void;
  maxRageSlots: number;
}

export default function CombatStatesPanel({
  character,
  charClass,
  stats,
  saveCharacterChanges,
  level,
  profBonus,
  setRollLog,
  
  isRaging,
  setIsRaging,
  rageSlots,
  setRageSlots,
  maxRageSlots,
}: CombatStatesPanelProps) {
  const subName = character?.subclass || character?.stats?.subclass || "";
  const subNameClean = subName.toLowerCase();

  const isBeastBarbarian = charClass === "Bárbaro" && (subNameClean.includes("besta") || subNameClean.includes("beast"));
  const isGiantBarbarian = charClass === "Bárbaro" && (subNameClean.includes("gigante") || subNameClean.includes("giant"));
  const isStarsDruid = charClass === "Druida" && (subNameClean.includes("estrela") || subNameClean.includes("star"));
  const isArmorerArtificer = charClass === "Artífice" && (subNameClean.includes("armeiro") || subNameClean.includes("armorer"));
  const isArtilleristArtificer = charClass === "Artífice" && (subNameClean.includes("artilheiro") || subNameClean.includes("artillerist"));

  const hasAnyState = 
    charClass === "Bárbaro" || isStarsDruid || 
    isArmorerArtificer || isArtilleristArtificer;

  if (!hasAnyState) return null;

  const handleToggleRage = () => {
    if (!isRaging && rageSlots <= 0) {
      alert("Sem usos de fúria restantes!");
      return;
    }
    const nextRaging = !isRaging;
    setIsRaging(nextRaging);
    
    if (nextRaging) {
      const newR = rageSlots - 1;
      setRageSlots(newR);
      saveCharacterChanges({ stats: { rageSlots: newR } });
      setRollLog(p => [{ label: "Entrou em Fúria!", result: 0, modifier: 0, sides: 0, total: 0, isCrit: false, isFail: false }, ...p]);
    } else {
      setRollLog(p => [{ label: "Saiu da fúria.", result: 0, modifier: 0, sides: 0, total: 0, isCrit: false, isFail: false }, ...p]);
    }
  };

  const rageBonusVal = getBarbarianRageBonus(level);

  const handleBeastAttack = () => {
    const forMod = Math.floor(((stats?.FOR || 10) - 10) / 2);
    const isClaw = (character?.stats?.beastWeapon || "").toLowerCase().includes("garra");
    const die = isClaw ? 6 : 8;
    const dmg = Math.floor(Math.random() * die) + 1;
    const appliedRage = isRaging ? rageBonusVal : 0;
    const totalDmg = dmg + forMod + appliedRage;

    setRollLog(p => [
      {
        label: `Ataque Bestial (${character.stats.beastWeapon})`,
        result: dmg,
        modifier: forMod + appliedRage,
        sides: die,
        total: totalDmg,
        isCrit: false,
        isFail: false,
        breakdown: `${dmg} + ${forMod} for${appliedRage ? ` + ${appliedRage} fúria` : ""}`,
      },
      ...p,
    ]);
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
        <Activity className="w-3.5 h-3.5 text-red-400" />
        Estados Ativos & Modificadores
      </p>

      <div className="space-y-4">
        {/* Barbarian Rage Toggle */}
        {charClass === "Bárbaro" && (
          <div className={`rounded-2xl p-4 border transition-all duration-500 bg-black/40 space-y-4 ${
            isRaging 
              ? "border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.15)]" 
              : "border-red-500/10"
          }`}>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-bold text-red-400 flex items-center gap-1.5">
                  Fúria {isRaging && <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />}
                </p>
                <p className="text-[10px] text-gray-500">Usos Restantes: {rageSlots} / {maxRageSlots}</p>
              </div>

              <div className="flex gap-1">
                {Array.from({ length: maxRageSlots }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      const newCurrent = i < rageSlots ? i : i + 1;
                      setRageSlots(newCurrent);
                      saveCharacterChanges({ stats: { rageSlots: newCurrent } });
                    }}
                    className={`w-5 h-5 rounded border text-[9px] font-bold flex items-center justify-center transition-colors ${
                      i < rageSlots 
                        ? "bg-red-500 text-white border-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]" 
                        : "bg-transparent text-gray-500 border-gray-600"
                    }`}
                  >
                    
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 items-center justify-between border-t border-white/5 pt-3">
              <span className="text-[10px] text-gray-400 font-bold uppercase">Dano de Fúria: +{rageBonusVal} (corpo a corpo c/ FOR)</span>
              <button
                onClick={handleToggleRage}
                aria-pressed={isRaging}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                  isRaging
                    ? "bg-red-600 text-white border-red-500 hover:bg-red-700"
                    : "bg-red-950/40 border-red-500/30 text-red-300 hover:bg-red-500/10"
                }`}
              >
                {isRaging ? "Sair da Fúria " : "Entrar em Fúria "}
              </button>
            </div>

            {/* Totem Spirit */}
            {character?.stats?.selectedTotem && (
              <div className="border-t border-white/5 pt-3 p-2 bg-red-500/5 border border-red-500/20 rounded-xl text-xs text-left animate-in fade-in">
                <p className="font-bold text-red-400">Espírito Totêmico: {character.stats.selectedTotem}</p>
                <p className="text-[9px] text-gray-500 mt-0.5 leading-snug">
                  {DND_TOTEMS.find(t => t.name === character.stats.selectedTotem)?.desc || ""}
                </p>
              </div>
            )}

            {/* Beast mutation */}
            {isBeastBarbarian && character?.stats?.beastWeapon && (
              <div className="border-t border-white/5 pt-3 space-y-2 text-xs text-left animate-in fade-in">
                <p className="font-bold text-red-400">Arma Bestial: {character.stats.beastWeapon}</p>
                <button
                  onClick={handleBeastAttack}
                  className="w-full py-1.5 bg-red-600/20 border border-red-500/30 hover:bg-red-600/30 rounded-lg text-xs font-bold text-red-300 transition-all text-center"
                >
                  Atacar com {character.stats.beastWeapon.split(" ")[0]}
                </button>
              </div>
            )}

            {/* Giant Element */}
            {isGiantBarbarian && character?.stats?.giantElement && (
              <div className="border-t border-white/5 pt-3 p-2 bg-orange-500/5 border border-orange-500/20 rounded-xl text-xs text-left animate-in fade-in">
                <p className="font-bold text-orange-400">Arremesso Elemental: {character.stats.giantElement}</p>
                <p className="text-[9px] text-gray-500 mt-0.5 leading-snug">
                  {DND_GIANT_ELEMENTS.find(g => g.name === character.stats.giantElement)?.desc || ""}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Stars Druid Active Form display */}
        {isStarsDruid && character?.stats?.starryForm && (
          <div className="rounded-2xl p-4 border border-cyan-500/30 bg-black/40 space-y-3 text-left">
            <p className="text-sm font-bold text-cyan-400">Forma Estrelada (Circle of Stars)</p>
            <div className="p-2.5 rounded-xl border border-cyan-500/20 bg-cyan-500/5 flex flex-col sm:flex-row justify-between sm:items-center gap-2 text-xs">
              <div>
                <p className="font-bold text-cyan-300">Forma Ativa: {character.stats.starryForm}</p>
                {character.stats.starryForm === "Arqueiro (Archer)" && <p className="text-gray-500 text-[10px] leading-snug">Ação Bônus: Tiro luminoso a até 18m.</p>}
                {character.stats.starryForm === "Cálice (Chalice)" && <p className="text-gray-500 text-[10px] leading-snug">Cura extra de 1d8 + Sabedoria.</p>}
                {character.stats.starryForm === "Dragão (Dragon)" && <p className="text-gray-500 text-[10px] leading-snug">Mínimo 10 no d20 para testes de INT/SAB/Concentração.</p>}
              </div>

              {character.stats.starryForm === "Arqueiro (Archer)" && (
                <button
                  onClick={() => {
                    const sabMod = Math.floor(((stats?.SAB || 10) - 10) / 2);
                    const r1 = Math.floor(Math.random() * 8) + 1;
                    setRollLog(p => [{ label: "Tiro Luminoso (Forma Estrelada)", result: r1, modifier: sabMod, sides: 8, total: r1 + sabMod, isCrit: false, isFail: false, breakdown: `${r1} + ${sabMod} sab` }, ...p]);
                  }}
                  className="px-2.5 py-1 bg-cyan-600/30 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-600/50 rounded text-xs font-bold transition-all"
                >
                  Atirar (1d8 + SAB)
                </button>
              )}
            </div>
          </div>
        )}

        {/* Artificer Armorer Model toggle/attack */}
        {isArmorerArtificer && character?.stats?.armorerModel && (
          <div className="rounded-2xl p-4 border border-emerald-500/30 bg-black/40 space-y-3 text-left">
            <p className="text-sm font-bold text-emerald-400">Armadura Arcana Ativa</p>
            <div className="p-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-xs space-y-1">
              <p className="font-bold text-white">Modelo: {character.stats.armorerModel}</p>
              {character.stats.armorerModel === "Guardião (Guardian)" && (
                <p className="text-gray-500 text-[10px] leading-snug">Sua armadura tem Manoplas de Trovão (1d8 trovão + INT) e concede Campo Defensivo.</p>
              )}
              {character.stats.armorerModel === "Infiltrador (Infiltrator)" && (
                <p className="text-gray-500 text-[10px] leading-snug">Sua armadura tem Lançador de Raios (1d6 raio + INT) e aumenta seu deslocamento em 1.5m.</p>
              )}
            </div>
          </div>
        )}

        {/* Artificer Artillerist Cannon */}
        {isArtilleristArtificer && character?.stats?.artilleristCannon && (
          <div className="rounded-2xl p-4 border border-emerald-500/30 bg-black/40 space-y-3 text-left">
            <p className="text-sm font-bold text-emerald-400">Canhão Eldritch Ativo</p>
            <div className="p-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-xs">
              <p className="font-bold text-white">Modelo: {character.stats.artilleristCannon}</p>
              <p className="text-gray-500 text-[10px] leading-snug">
                {DND_ARTILLERIST_CANNONS.find(c => c.name === character.stats.artilleristCannon)?.desc || ""}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
