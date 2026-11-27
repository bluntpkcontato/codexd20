/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { Sparkles, Check, Plus } from "lucide-react";
import {
  DND_MANEUVERS,
  DND_RUNES,
  DND_METAMAGIC,
  DND_DRACONIC_ELEMENTS,
  DND_INVOCATIONS,
  DND_PACT_BOONS,
  DND_INFUSIONS,
  DND_ARMORER_MODELS,
  DND_ARTILLERIST_CANNONS,
  DND_FAVORED_ENEMIES,
  DND_FAVORED_TERRAINS,
  DND_HUNTER_FEATURES,
  DND_TOTEMS,
  DND_BEAST_WEAPONS,
  DND_GIANT_ELEMENTS,
  DND_STARRY_FORMS,
  normalizeString,
} from "@/utils/dndMath";

interface CharacterChoicesAndAsiPanelProps {
  character: any;
  stats: any;
  level: number;
  charClass: string;
  maxHp: number;
  hp: number;
  setMaxHp: (v: number) => void;
  setHp: (v: number) => void;
  saveCharacterChanges: (changes: any) => void;
}

const ATTRS = ["FOR", "DES", "CON", "INT", "SAB", "CAR"] as const;

export function getUnlockedAsiCount(charClass: string, level: number): number {
  const norm = normalizeString(charClass);
  const baseLevels = [4, 8, 12, 16, 19];
  const extraLevels =
    norm === "guerreiro" || norm === "fighter"
      ? [6, 14]
      : norm === "ladino" || norm === "rogue"
        ? [10]
        : [];
  return [...baseLevels, ...extraLevels].filter((lvl) => level >= lvl).length;
}

export default function CharacterChoicesAndAsiPanel({
  character,
  stats,
  level,
  charClass,
  maxHp,
  hp,
  setMaxHp,
  setHp,
  saveCharacterChanges,
}: CharacterChoicesAndAsiPanelProps) {
  const [asiMode, setAsiMode] = useState<"plus2" | "plus1x2">("plus2");
  const [asiAttrA, setAsiAttrA] = useState<string>("FOR");
  const [asiAttrB, setAsiAttrB] = useState<string>("CON");

  const normClass = normalizeString(charClass);
  const subName = character?.subclass || stats?.subclass || "";
  const normSub = normalizeString(subName);

  const unlockedAsis = getUnlockedAsiCount(charClass, level);
  const asiHistory: any[] = Array.isArray(stats?.asiHistory) ? stats.asiHistory : [];
  const featCountFromAsi = Math.max(
    0,
    (Array.isArray(character?.feats) ? character.feats.length : 0) -
      (normalizeString(character?.race).includes("variante") ? 1 : 0)
  );
  const usedAsis = asiHistory.length + featCountFromAsi;
  const remainingAsis = Math.max(0, unlockedAsis - usedAsis);

  const maxAttrCap = (attr: string) => {
    if ((normClass === "barbaro" || normClass === "barbarian") && level >= 20 && (attr === "FOR" || attr === "CON")) {
      return 24;
    }
    return 20;
  };

  const handleApplyAsi = () => {
    if (remainingAsis <= 0) return;
    const nextStats: Record<string, any> = {};
    const oldConMod = Math.floor(((stats?.CON || 10) - 10) / 2);

    if (asiMode === "plus2") {
      const cur = Number(stats?.[asiAttrA] || 10);
      const cap = maxAttrCap(asiAttrA);
      if (cur >= cap) {
        alert(`${asiAttrA} já atingiu o limite máximo (${cap}).`);
        return;
      }
      const nextVal = Math.min(cap, cur + 2);
      nextStats[asiAttrA] = nextVal;
      nextStats.asiHistory = [...asiHistory, { mode: "plus2", stats: { [asiAttrA]: nextVal - cur }, atLevel: level }];
    } else {
      if (asiAttrA === asiAttrB) {
        alert("Selecione dois atributos diferentes para +1 / +1.");
        return;
      }
      const curA = Number(stats?.[asiAttrA] || 10);
      const curB = Number(stats?.[asiAttrB] || 10);
      if (curA >= maxAttrCap(asiAttrA) || curB >= maxAttrCap(asiAttrB)) {
        alert("Um dos atributos selecionados já atingiu o limite máximo.");
        return;
      }
      nextStats[asiAttrA] = curA + 1;
      nextStats[asiAttrB] = curB + 1;
      nextStats.asiHistory = [...asiHistory, { mode: "plus1x2", stats: { [asiAttrA]: 1, [asiAttrB]: 1 }, atLevel: level }];
    }

    // Se Constituição aumentou o modificador, recalcula retroativamente +1 PV por nível (regra PHB p. 177)
    const newConScore = nextStats.CON !== undefined ? nextStats.CON : Number(stats?.CON || 10);
    const newConMod = Math.floor((newConScore - 10) / 2);
    const conModDiff = newConMod - oldConMod;
    if (conModDiff > 0) {
      const hpDelta = conModDiff * level;
      const updatedMax = maxHp + hpDelta;
      const updatedCur = hp + hpDelta;
      nextStats.maxHp = updatedMax;
      nextStats.currentHp = updatedCur;
      setMaxHp(updatedMax);
      setHp(updatedCur);
    }

    saveCharacterChanges({ stats: nextStats });
  };

  const toggleMultiOption = (key: string, value: string, maxAllowed: number) => {
    const current: string[] = Array.isArray(stats?.[key]) ? stats[key] : [];
    let updated: string[];
    if (current.includes(value)) {
      updated = current.filter((v) => v !== value);
    } else {
      if (current.length >= maxAllowed) {
        updated = maxAllowed === 1 ? [value] : [...current.slice(1), value];
      } else {
        updated = [...current, value];
      }
    }
    saveCharacterChanges({ stats: { [key]: updated } });
  };

  const setSingleOption = (key: string, value: string) => {
    saveCharacterChanges({ stats: { [key]: stats?.[key] === value ? "" : value } });
  };

  const isBattleMaster = normClass === "guerreiro" && (normSub.includes("batalha") || normSub.includes("battle") || normSub.includes("mestre"));
  const isRuneKnight = normClass === "guerreiro" && level >= 3 && (normSub.includes("runa") || normSub.includes("rune") || normSub.includes("runico"));
  const isSorcerer = normClass === "feiticeiro";
  const isDraconicSorcerer = isSorcerer && normSub.includes("dracon");
  const isWarlock = normClass === "bruxo";
  const isArtificer = normClass === "artifice";
  const isArmorer = isArtificer && level >= 3 && (normSub.includes("armeiro") || normSub.includes("armorer"));
  const isArtillerist = isArtificer && level >= 3 && (normSub.includes("artilheiro") || normSub.includes("artillerist"));
  const isRanger = normClass === "patrulheiro";
  const isHunterRanger = isRanger && level >= 3 && (normSub.includes("cacador") || normSub.includes("hunter"));
  const isTotemBarb = normClass === "barbaro" && level >= 3 && (normSub.includes("totem") || normSub.includes("selvagem"));
  const isBeastBarb = normClass === "barbaro" && level >= 3 && (normSub.includes("besta") || normSub.includes("beast"));
  const isGiantBarb = normClass === "barbaro" && level >= 3 && (normSub.includes("gigante") || normSub.includes("giant"));
  const isStarsDruid = normClass === "druida" && level >= 2 && (normSub.includes("estrela") || normSub.includes("star"));

  const maxManeuvers = level >= 15 ? 9 : level >= 10 ? 7 : level >= 7 ? 5 : 3;
  const maxRunes = level >= 15 ? 5 : level >= 10 ? 4 : level >= 7 ? 3 : 2;
  const maxMetamagic = level >= 17 ? 4 : level >= 10 ? 3 : 2;
  const maxInvocations = level >= 18 ? 8 : level >= 15 ? 7 : level >= 12 ? 6 : level >= 9 ? 5 : level >= 7 ? 4 : level >= 5 ? 3 : 2;
  const maxInfusions = level >= 18 ? 12 : level >= 14 ? 10 : level >= 10 ? 8 : level >= 6 ? 6 : 4;
  const maxFavored = level >= 14 ? 3 : level >= 6 ? 2 : 1;

  return (
    <div className="space-y-6">
      {/* Incremento no Valor de Habilidade (ASI) */}
      <div className="rounded-2xl border border-border bg-surface/50 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-heading font-bold text-primary uppercase tracking-widest text-xs">
              Incremento de Atributo (ASI)
            </h3>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Nos níveis 4, 8, 12, 16 e 19 (e níveis extras de Guerreiro/Ladino), escolha entre +2 de Atributo ou 1 Talento.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold border border-primary/30 bg-primary/10 text-primary shrink-0">
            {remainingAsis} de {unlockedAsis} livres
          </span>
        </div>

        {unlockedAsis === 0 ? (
          <p className="text-xs text-gray-500 italic">
            Desbloqueado a partir do 4º nível.
          </p>
        ) : remainingAsis === 0 ? (
          <p className="text-xs text-emerald-400 font-medium">
            Todos os incrementos/talentos disponíveis para o nível {level} já foram aplicados.
          </p>
        ) : (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAsiMode("plus2")}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                  asiMode === "plus2"
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-white/10 bg-black/20 text-gray-400"
                }`}
              >
                +2 em 1 Atributo
              </button>
              <button
                type="button"
                onClick={() => setAsiMode("plus1x2")}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                  asiMode === "plus1x2"
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-white/10 bg-black/20 text-gray-400"
                }`}
              >
                +1 em 2 Atributos
              </button>
            </div>

            <div className={`grid ${asiMode === "plus1x2" ? "grid-cols-2" : "grid-cols-1"} gap-2`}>
              <select
                value={asiAttrA}
                onChange={(e) => setAsiAttrA(e.target.value)}
                className="bg-background border border-border rounded-xl p-2.5 text-xs text-white outline-none"
              >
                {ATTRS.map((a) => (
                  <option key={a} value={a}>
                    {a} (Atual: {stats?.[a] || 10} / Máx {maxAttrCap(a)})
                  </option>
                ))}
              </select>
              {asiMode === "plus1x2" && (
                <select
                  value={asiAttrB}
                  onChange={(e) => setAsiAttrB(e.target.value)}
                  className="bg-background border border-border rounded-xl p-2.5 text-xs text-white outline-none"
                >
                  {ATTRS.map((a) => (
                    <option key={a} value={a}>
                      {a} (Atual: {stats?.[a] || 10} / Máx {maxAttrCap(a)})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <button
              type="button"
              onClick={handleApplyAsi}
              className="w-full py-2.5 rounded-xl font-bold text-black text-xs flex items-center justify-center gap-1.5 transition-transform hover:scale-[1.01]"
              style={{ background: "linear-gradient(135deg, #9c8033, #c9a84c)" }}
            >
              <Plus className="w-3.5 h-3.5" /> Aplicar Incremento de Atributo
            </button>
          </div>
        )}
      </div>

      {/* Battle Master Maneuvers */}
      {isBattleMaster && (
        <MultiChoiceCard
          title="Manobras de Mestre de Batalha"
          subtitle={`Escolha até ${maxManeuvers} manobras conhecidas`}
          options={DND_MANEUVERS}
          selected={stats?.selectedManeuvers || []}
          maxAllowed={maxManeuvers}
          onToggle={(name) => toggleMultiOption("selectedManeuvers", name, maxManeuvers)}
        />
      )}

      {/* Rune Knight Runes */}
      {isRuneKnight && (
        <MultiChoiceCard
          title="Runas do Cavaleiro Rúnico"
          subtitle={`Escolha até ${maxRunes} runas inscritas`}
          options={DND_RUNES}
          selected={stats?.selectedRunes || []}
          maxAllowed={maxRunes}
          onToggle={(name) => toggleMultiOption("selectedRunes", name, maxRunes)}
        />
      )}

      {/* Sorcerer Draconic Ancestry */}
      {isDraconicSorcerer && (
        <SingleChoiceCard
          title="Ancestralidade Dracônica"
          subtitle="Define o elemento da sua Linhagem Dracônica"
          options={DND_DRACONIC_ELEMENTS}
          selected={stats?.draconicElement || ""}
          onSelect={(name) => setSingleOption("draconicElement", name)}
        />
      )}

      {/* Sorcerer Metamagic */}
      {isSorcerer && level >= 3 && (
        <MultiChoiceCard
          title="Opções de Metamagia"
          subtitle={`Escolha até ${maxMetamagic} opções de Metamagia`}
          options={DND_METAMAGIC}
          selected={stats?.selectedMetamagic || []}
          maxAllowed={maxMetamagic}
          onToggle={(name) => toggleMultiOption("selectedMetamagic", name, maxMetamagic)}
        />
      )}

      {/* Warlock Invocations & Pact Boon */}
      {isWarlock && level >= 2 && (
        <MultiChoiceCard
          title="Invocações Místicas"
          subtitle={`Escolha até ${maxInvocations} invocações ativas`}
          options={DND_INVOCATIONS}
          selected={stats?.selectedInvocations || []}
          maxAllowed={maxInvocations}
          onToggle={(name) => toggleMultiOption("selectedInvocations", name, maxInvocations)}
        />
      )}
      {isWarlock && level >= 3 && (
        <SingleChoiceCard
          title="Dádiva do Pacto (Nível 3)"
          subtitle="Escolha a dádiva concedida pelo seu Patrono"
          options={DND_PACT_BOONS}
          selected={stats?.pactBoon || ""}
          onSelect={(name) => setSingleOption("pactBoon", name)}
        />
      )}

      {/* Artificer Infusions & Specialist */}
      {isArtificer && level >= 2 && (
        <MultiChoiceCard
          title="Infusões de Artífice Conhecidas"
          subtitle={`Escolha até ${maxInfusions} infusões conhecidas`}
          options={DND_INFUSIONS}
          selected={stats?.selectedInfusions || []}
          maxAllowed={maxInfusions}
          onToggle={(name) => toggleMultiOption("selectedInfusions", name, maxInfusions)}
        />
      )}
      {isArmorer && (
        <SingleChoiceCard
          title="Modelo da Armadura Arcana (Armeiro)"
          subtitle="Pode ser alternado após descanso curto ou longo"
          options={DND_ARMORER_MODELS}
          selected={stats?.armorerModel || ""}
          onSelect={(name) => setSingleOption("armorerModel", name)}
        />
      )}
      {isArtillerist && (
        <SingleChoiceCard
          title="Canhão Eldritch (Artilheiro)"
          subtitle="Escolha o modelo do seu canhão arcano"
          options={DND_ARTILLERIST_CANNONS}
          selected={stats?.artilleristCannon || ""}
          onSelect={(name) => setSingleOption("artilleristCannon", name)}
        />
      )}

      {/* Ranger Favored Enemies, Terrains & Hunter */}
      {isRanger && (
        <>
          <MultiChoiceCard
            title="Inimigo Favorito (Patrulheiro)"
            subtitle={`Escolha até ${maxFavored} tipo(s) de inimigo favorito`}
            options={DND_FAVORED_ENEMIES}
            selected={stats?.selectedFavoredEnemies || []}
            maxAllowed={maxFavored}
            onToggle={(name) => toggleMultiOption("selectedFavoredEnemies", name, maxFavored)}
          />
          <MultiChoiceCard
            title="Explorador Natural (Terreno Favorito)"
            subtitle={`Escolha até ${maxFavored} terreno(s) favorito(s)`}
            options={DND_FAVORED_TERRAINS}
            selected={stats?.selectedFavoredTerrains || []}
            maxAllowed={maxFavored}
            onToggle={(name) => toggleMultiOption("selectedFavoredTerrains", name, maxFavored)}
          />
        </>
      )}
      {isHunterRanger && (
        <SingleChoiceCard
          title="Presa do Caçador (Hunter)"
          subtitle="Escolha sua tática de caça de 3º nível"
          options={DND_HUNTER_FEATURES}
          selected={stats?.hunterFeature || ""}
          onSelect={(name) => setSingleOption("hunterFeature", name)}
        />
      )}

      {/* Barbarian Subclass Choices */}
      {isTotemBarb && (
        <SingleChoiceCard
          title="Espírito Totêmico"
          subtitle="Escolha seu guia espiritual de fúria"
          options={DND_TOTEMS}
          selected={stats?.selectedTotem || ""}
          onSelect={(name) => setSingleOption("selectedTotem", name)}
        />
      )}
      {isBeastBarb && (
        <SingleChoiceCard
          title="Forma da Besta"
          subtitle="Arma natural manifestada ao entrar em Fúria"
          options={DND_BEAST_WEAPONS}
          selected={stats?.beastWeapon || ""}
          onSelect={(name) => setSingleOption("beastWeapon", name)}
        />
      )}
      {isGiantBarb && (
        <SingleChoiceCard
          title="Cutelo Elemental (Caminho do Gigante)"
          subtitle="Elemento canalizado na sua arma durante a Fúria"
          options={DND_GIANT_ELEMENTS}
          selected={stats?.giantElement || ""}
          onSelect={(name) => setSingleOption("giantElement", name)}
        />
      )}

      {/* Circle of Stars Druid */}
      {isStarsDruid && (
        <SingleChoiceCard
          title="Constelação da Forma Estrelada"
          subtitle="Escolha a constelação ativa ao usar Forma Estrelada"
          options={DND_STARRY_FORMS}
          selected={stats?.starryForm || ""}
          onSelect={(name) => setSingleOption("starryForm", name)}
        />
      )}
    </div>
  );
}

function MultiChoiceCard({
  title,
  subtitle,
  options,
  selected,
  maxAllowed,
  onToggle,
}: {
  title: string;
  subtitle: string;
  options: { name: string; desc: string }[];
  selected: string[];
  maxAllowed: number;
  onToggle: (name: string) => void;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface/50 p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h4 className="font-heading font-bold text-primary uppercase tracking-widest text-xs flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> {title}
          </h4>
          <p className="text-[11px] text-gray-400 mt-0.5">{subtitle}</p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold border border-primary/30 bg-primary/10 text-primary shrink-0">
          {selected.length}/{maxAllowed}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto pr-1">
        {options.map((opt) => {
          const active = selected.includes(opt.name);
          return (
            <button
              key={opt.name}
              type="button"
              onClick={() => onToggle(opt.name)}
              className={`p-3 rounded-xl border text-left transition-all ${
                active
                  ? "border-primary bg-primary/10 text-white"
                  : "border-white/5 bg-black/25 text-gray-300 hover:border-white/20"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-bold ${active ? "text-primary" : "text-white"}`}>{opt.name}</span>
                {active && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
              </div>
              <p className="text-[10px] text-gray-400 mt-1 leading-relaxed">{opt.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SingleChoiceCard({
  title,
  subtitle,
  options,
  selected,
  onSelect,
}: {
  title: string;
  subtitle: string;
  options: { name: string; desc: string }[];
  selected: string;
  onSelect: (name: string) => void;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface/50 p-5 space-y-3">
      <div>
        <h4 className="font-heading font-bold text-primary uppercase tracking-widest text-xs flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" /> {title}
        </h4>
        <p className="text-[11px] text-gray-400 mt-0.5">{subtitle}</p>
      </div>
      <div className="grid grid-cols-1 gap-2 max-h-56 overflow-y-auto pr-1">
        {options.map((opt) => {
          const active = selected === opt.name;
          return (
            <button
              key={opt.name}
              type="button"
              onClick={() => onSelect(opt.name)}
              className={`p-3 rounded-xl border text-left transition-all ${
                active
                  ? "border-primary bg-primary/10 text-white"
                  : "border-white/5 bg-black/25 text-gray-300 hover:border-white/20"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-bold ${active ? "text-primary" : "text-white"}`}>{opt.name}</span>
                {active && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
              </div>
              <p className="text-[10px] text-gray-400 mt-1 leading-relaxed">{opt.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
