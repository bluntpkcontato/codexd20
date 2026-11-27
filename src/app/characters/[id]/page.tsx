"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ChevronLeft, Heart, Shield, Zap, Sword, BookOpen,
  Dices, Bot, Send, X, Star, Flame, Wind, Mountain,
  Eye, Brain, MessageCircle, Swords, Backpack, Scroll,
  Plus, Trash, Sparkles, Camera
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { calculateModifier, calculateProficiencyBonus, formatModifier, CLASS_SAVING_THROWS, getUnarmedDamageDie, DND_EQUIPMENT_CATALOG, DND_FEATS, calculateUnarmedDamage, hasSpellbook, getSpellcastingAbility, getSubclassChoiceLevel, getSpellSlotsByLevel, getFixedRacialSpells, normalizeString, hasFeat, calculateBonusHpPerLevel, parseWeaponDamageSpec, computeWeaponCombatStats, spellMatchesClass } from "@/utils/dndMath";
import dndExpansion from "@/data/dnd_expansion.json";
import { getClassFeaturesAtLevel, getSubclassFeatureLevels } from "@/data/classProgression";
import { getAbilityModifier } from "@/lib/rules/abilityScores";
import { getProficiencyBonus } from "@/lib/rules/proficiency";
import { calculateSkillBonus } from "@/lib/rules/skills";
import { calculateSavingThrowBonus } from "@/lib/rules/savingThrows";
import { buildRollBreakdown } from "@/lib/rules/dice";
import { calculateInitiative, calculateArmorClass, calculateUnarmedStrikeDamage, calculateCharacterSpeed } from "@/lib/rules/combat";
import { supabase } from "@/lib/supabase";
import spellsData from "@/data/spells_pt.json";
import { getRacePresetImage, PRESET_PORTRAITS } from "@/utils/racePresets";
import CombatHealthPanel from "@/components/character/CombatHealthPanel";
import CombatStatsGrid from "@/components/character/CombatStatsGrid";
import CombatAttacksPanel from "@/components/character/CombatAttacksPanel";
import CombatQuickActions from "@/components/character/CombatQuickActions";
import CombatResourcesPanel from "@/components/character/CombatResourcesPanel";
import CombatStatesPanel from "@/components/character/CombatStatesPanel";
import CombatConditionsPanel from "@/components/character/CombatConditionsPanel";
import CombatRestPanel from "@/components/character/CombatRestPanel";
import CombatLogPanel from "@/components/character/CombatLogPanel";
import CharacterChoicesAndAsiPanel from "@/components/character/CharacterChoicesAndAsiPanel";
import { Volume2, VolumeX } from "lucide-react";
import { DndChatbot } from "@/components/DndChatbot";
import { OptimizedLoopVideo } from "@/components/OptimizedLoopVideo";
import { SITE_ART } from "@/data/siteArt";

function rollDiceTotal(count: number, sides: number): number {
  const safeCount = Math.max(1, count);
  const safeSides = Math.max(1, sides);
  const buf = new Uint32Array(safeCount);
  if (typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(buf);
    let sum = 0;
    for (let i = 0; i < safeCount; i++) {
      sum += (buf[i] % safeSides) + 1;
    }
    return sum;
  }
  let fallback = 0;
  for (let i = 0; i < safeCount; i++) {
    fallback += Math.floor(Math.random() * safeSides) + 1;
  }
  return fallback;
}


// ─── Dados do Sistema ────────────────────────────────────────────────────────
const ATTR_INFO: Record<string, { name: string; icon: any; color: string; description: string; examples: string }> = {
  FOR: { name: "Força",        icon: Mountain, color: "text-red-400",    description: "Poder físico bruto. Carregue cargas pesadas, arrebente portas e acerte inimigos em combate corpo a corpo.", examples: "Atacar com espada, erguer pedra enorme, agarrar inimigo" },
  DES: { name: "Destreza",     icon: Wind,     color: "text-green-400",  description: "Agilidade, reflexos e coordenação. Determina sua iniciativa e defesa quando se esquiva.", examples: "Atirar com arco, se esgueirar, fazer malabarismo" },
  CON: { name: "Constituição", icon: Heart,    color: "text-rose-400",   description: "Resistência e vitalidade. Determina seu HP máximo e resistência a doenças e venenos.", examples: "Resistir veneno, marcha prolongada, prender o fôlego" },
  INT: { name: "Inteligência", icon: Brain,    color: "text-blue-400",   description: "Raciocínio lógico, memória e aprendizado. Magos usam INT para conjurar seus feitiços.", examples: "Lembrar de história, decifrar código, usar magia arcana" },
  SAB: { name: "Sabedoria",    icon: Eye,      color: "text-amber-400",  description: "Percepção, intuição e conexão com o mundo. Clérigos canalizam poder divino via SAB.", examples: "Notar emboscada, curar ferimentos, sentir mentiras" },
  CAR: { name: "Carisma",      icon: Flame,    color: "text-purple-400", description: "Força de personalidade, charme e liderança. Bardos e Bruxos usam CAR para sua magia.", examples: "Convencer guarda, intimidar bandido, negociar preço" },
};

const SKILLS = [
  { name: "Acrobacia",          attr: "DES", icon: "" },
  { name: "Arcanismo",          attr: "INT", icon: "" },
  { name: "Atletismo",          attr: "FOR", icon: "" },
  { name: "Atuação",            attr: "CAR", icon: "" },
  { name: "Enganação",          attr: "CAR", icon: "" },
  { name: "Furtividade",        attr: "DES", icon: "" },
  { name: "História",           attr: "INT", icon: "" },
  { name: "Intimidação",        attr: "CAR", icon: "" },
  { name: "Intuição",           attr: "SAB", icon: "" },
  { name: "Investigação",       attr: "INT", icon: "" },
  { name: "Adestrar Animais",   attr: "SAB", icon: "" },
  { name: "Medicina",           attr: "SAB", icon: "" },
  { name: "Natureza",           attr: "INT", icon: "" },
  { name: "Percepção",          attr: "SAB", icon: "" },
  { name: "Persuasão",          attr: "CAR", icon: "" },
  { name: "Prestidigitação",    attr: "DES", icon: "" },
  { name: "Religião",           attr: "INT", icon: "" },
  { name: "Sobrevivência",      attr: "SAB", icon: "" },
];

const CONDITIONS = [
  { name: "Envenenado",  icon: "", color: "green",  desc: "Desvantagem em ataques e testes de habilidade." },
  { name: "Caído",       icon: "", color: "gray",   desc: "Ataques corpo-a-corpo têm vantagem contra você." },
  { name: "Amedrontado", icon: "", color: "purple", desc: "Não pode avançar em direção à fonte do medo." },
  { name: "Atordoado",   icon: "", color: "yellow", desc: "Incapacitado. TR de CON e DES falham automaticamente." },
  { name: "Enfeitiçado", icon: "", color: "violet", desc: "Não pode atacar o encantador. Ele tem vantagem em CAR." },
  { name: "Invisível",   icon: "", color: "blue",   desc: "Ataques contra você têm desvantagem. Seus ataques têm vantagem." },
];

const CLASS_THEMES: Record<string, { gradient: string; accent: string; symbol: string }> = {
  "Bárbaro":    { gradient: "from-red-950 via-card/95 to-background",   accent: "#ef4444", symbol: "" },
  "Bardo":      { gradient: "from-purple-950 via-card/95 to-background", accent: "#a855f7", symbol: "" },
  "Clérigo":    { gradient: "from-yellow-950 via-card/95 to-background", accent: "#eab308", symbol: "" },
  "Druida":     { gradient: "from-green-950 via-card/95 to-background",  accent: "#22c55e", symbol: "" },
  "Guerreiro":  { gradient: "from-slate-800 via-card/95 to-background",  accent: "#94a3b8", symbol: "" },
  "Ladino":     { gradient: "from-gray-900 via-card/95 to-background",   accent: "#6b7280", symbol: "" },
  "Mago":       { gradient: "from-blue-950 via-card/95 to-background",   accent: "#3b82f6", symbol: "" },
  "Feiticeiro": { gradient: "from-violet-950 via-card/95 to-background", accent: "#8b5cf6", symbol: "" },
  "Bruxo":      { gradient: "from-indigo-950 via-card/95 to-background", accent: "#6366f1", symbol: "" },
  "Monge":      { gradient: "from-amber-950 via-card/95 to-background",  accent: "#f59e0b", symbol: "" },
  "Paladino":   { gradient: "from-yellow-900 via-card/95 to-background", accent: "#fbbf24", symbol: "" },
  "Patrulheiro":{ gradient: "from-emerald-950 via-card/95 to-background",accent: "#10b981", symbol: "" },
  "Artífice":   { gradient: "from-cyan-950 via-card/95 to-background",   accent: "#06b6d4", symbol: "" },
};

// ─── Chatbot Flutuante ───────────────────────────────────────────────────────


// ─── Tooltip de Atributo ─────────────────────────────────────────────────────
function AttrTooltip({ attrKey, onRoll }: { attrKey: string; onRoll: () => void }) {
  const info = ATTR_INFO[attrKey];
  const Icon = info.icon;
  const mod = 0; // placeholder, parent passes roll

  return (
    <div className="absolute z-50 bottom-full mb-3 left-1/2 -translate-x-1/2 w-64 rounded-2xl overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.8)] pointer-events-none"
      style={{ background: "linear-gradient(135deg, rgba(15,5,35,0.98), rgba(10,5,25,0.98))", border: "1px solid rgba(156,128,51,0.4)" }}>
      <div className="px-4 py-3 border-b border-primary/10" style={{ background: "linear-gradient(90deg, rgba(156,128,51,0.15), transparent)" }}>
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${info.color}`} />
          <p className="font-heading font-bold text-primary text-sm">{info.name}</p>
        </div>
      </div>
      <div className="px-4 py-3 space-y-2">
        <p className="text-xs text-gray-300 leading-relaxed">{info.description}</p>
        <div className="border-t border-primary/10 pt-2">
          <p className="text-xs text-primary/60 font-bold uppercase tracking-wider mb-1">Exemplos de uso</p>
          <p className="text-xs text-gray-400 italic">{info.examples}</p>
        </div>
        <p className="text-xs text-primary/50 text-center">Clique para rolar </p>
      </div>
    </div>
  );
}

// ─── Página Principal ─────────────────────────────────────────────────────────
export default function CharacterSheetPage() {
  const params = useParams();
  const router = useRouter();
  const [character, setCharacter] = useState<any>(null);
  const level = character?.level || 1;
  const charClass = character?.char_class || character?.class_name || "Guerreiro";
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"codice" | "pericias" | "combate" | "mochila" | "grimorio" | "dados" | "talentos">("codice");
  const [hp, setHp] = useState(10);
  const [maxHp, setMaxHp] = useState(10);
  const [tempHp, setTempHp] = useState(0);
  const [hitDice, setHitDice] = useState(1);
  const [maxHitDice, setMaxHitDice] = useState(1);
  const [showShortRestModal, setShowShortRestModal] = useState(false);
  const [inspiration, setInspiration] = useState(false);
  const [deathSaves, setDeathSaves] = useState({ successes: 0, failures: 0 });
  const [onlyProficientSkills, setOnlyProficientSkills] = useState(true);

  // HP History Modal
  const [showHpHistoryModal, setShowHpHistoryModal] = useState(false);
  const [hpHistoryList, setHpHistoryList] = useState<any[]>([]);

  // Class resources
  const [sorceryPoints, setSorceryPoints] = useState(0);
  const [maxSorceryPoints, setMaxSorceryPoints] = useState(0);
  
  const [kiPoints, setKiPoints] = useState(0);
  const [maxKiPoints, setMaxKiPoints] = useState(0);
  
  const [bardicInspirations, setBardicInspirations] = useState(0);
  const [maxBardicInspirations, setMaxBardicInspirations] = useState(0);
  
  const [channelDivinity, setChannelDivinity] = useState(0);
  const [maxChannelDivinity, setMaxChannelDivinity] = useState(0);
  
  const [wildShapes, setWildShapes] = useState(0);
  const [maxWildShapes, setMaxWildShapes] = useState(0);

  // Sound Player State
  const [soundEnabled, setSoundEnabled] = useState(false);
  const toggleMusic = () => setSoundEnabled(!soundEnabled);
  const [rollLog, setRollLog] = useState<{ label: string; result: number; modifier: number; sides: number; total: number; isCrit: boolean; isFail: boolean; breakdown?: any }[]>([]);
  const [activeRoll, setActiveRoll] = useState<any>(null);
  const [conditions, setConditions] = useState<string[]>([]);
  const [hoveredAttr, setHoveredAttr] = useState<string | null>(null);
  const [customDice, setCustomDice] = useState("");

  // Level Up States
  const [showLevelUpModal, setShowLevelUpModal] = useState(false);
  const [levelUpHpGained, setLevelUpHpGained] = useState<number | null>(null);
  const [rollingLevelUp, setRollingLevelUp] = useState(false);
  const [levelUpSummary, setLevelUpSummary] = useState<string[]>([]);
  const [isLevelingUp, setIsLevelingUp] = useState(false);
  const [levelUpSummaryObj, setLevelUpSummaryObj] = useState<any | null>(null);
  const [selectedLevelUpSubclass, setSelectedLevelUpSubclass] = useState<any>(null);

  // Feats
  const [characterFeats, setCharacterFeats] = useState<any[]>([]);
  const [showFeatCatalog, setShowFeatCatalog] = useState(false);
  const [pendingHalfFeat, setPendingHalfFeat] = useState<{ feat: any; options: string[]; selectedStat: string } | null>(null);
  const [spellBookScope, setSpellBookScope] = useState<"known" | "class" | "all">("known");

  // Equipment catalog
  const [showEquipmentCatalog, setShowEquipmentCatalog] = useState(false);
  const [equipCatalogSearch, setEquipCatalogSearch] = useState("");
  const [equipCatalogTab, setEquipCatalogTab] = useState<"armas" | "armaduras" | "outros">("armas");

  // Backpack / Inventory
  const [inventory, setInventory] = useState<any[]>([]);
  const [newItemName, setNewItemName] = useState("");
  const [newItemType, setNewItemType] = useState("Equipamento");
  const [newItemWeight, setNewItemWeight] = useState(0);
  const [newItemAmount, setNewItemAmount] = useState(1);
  const [newItemBonus, setNewItemBonus] = useState(10); // Standard base AC for armor, or damage die for weapon, etc.

  // Combat resources
  const [superiorityDice, setSuperiorityDice] = useState(4);
  const [maxSuperiorityDice, setMaxSuperiorityDice] = useState(4);
  const [rageSlots, setRageSlots] = useState(2);
  const [maxRageSlots, setMaxRageSlots] = useState(2);
  const [isRaging, setIsRaging] = useState(false);
  const [spellSlots, setSpellSlots] = useState<Record<number, { current: number; max: number }>>(
    Object.fromEntries(Array.from({ length: 9 }, (_, i) => [i + 1, { current: 0, max: 0 }]))
  );

  // Spellbook Filter/Search
  const [searchSpell, setSearchSpell] = useState("");
  const [spellClassFilter, setSpellClassFilter] = useState("Todas");
  const [spellLevelFilter, setSpellLevelFilter] = useState("Todos");
  const [selectedSpell, setSelectedSpell] = useState<any>(null);

  // Portrait customization states
  const [showPortraitModal, setShowPortraitModal] = useState(false);
  const [customImageUrl, setCustomImageUrl] = useState("");

  // AI Image generator states
  const [generatingAiImage, setGeneratingAiImage] = useState(false);
  const [aiHair, setAiHair] = useState("");
  const [aiEyes, setAiEyes] = useState("");
  const [aiSkin, setAiSkin] = useState("");
  const [aiBody, setAiBody] = useState("");
  const [aiScars, setAiScars] = useState("");
  const [aiTattoos, setAiTattoos] = useState("");
  const [aiClothing, setAiClothing] = useState("");
  const [aiColors, setAiColors] = useState("");
  const [aiSymbols, setAiSymbols] = useState("");

  useEffect(() => {
    const fetchCharacter = async () => {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData?.user) { router.push("/login"); return; }

      const { data, error } = await supabase
        .from("characters")
        .select("*")
        .eq("id", params.id)
        .eq("user_id", authData.user.id)
        .single();

      if (error || !data) {
        router.push("/dashboard");
        return;
      }

      setCharacter(data);
      setCharacterFeats(data.feats || []);
      
      const level = data.level || 1;
      const charClass = data.char_class || data.class_name || "Guerreiro";
      const conMod = Math.floor(((data.stats?.CON || 10) - 10) / 2);

      let hitDie = 8;
      if (charClass === "Bárbaro") hitDie = 12;
      else if (["Guerreiro", "Paladino", "Patrulheiro"].includes(charClass)) hitDie = 10;
      else if (["Mago", "Feiticeiro"].includes(charClass)) hitDie = 6;

      const bonusHpPerLvl = calculateBonusHpPerLevel(data);
      const calculatedMaxHp = data.stats?.maxHp || (hitDie + conMod + bonusHpPerLvl + (level - 1) * (Math.floor(hitDie / 2) + 1 + conMod + bonusHpPerLvl));
      const calculatedHp = data.stats?.currentHp !== undefined ? data.stats.currentHp : calculatedMaxHp;

      setHp(calculatedHp);
      setMaxHp(calculatedMaxHp);
      
      const items = data.inventory || data.data?.inventory || [
        { name: "Armadura de Couro", type: "Armadura", bonus: 11, amount: 1, weight: 10, equipped: true },
        { name: "Espada Longa", type: "Arma", bonus: 8, amount: 1, weight: 3, equipped: true },
        { name: "Bolsa de Aventureiro", type: "Equipamento", amount: 1, weight: 5, equipped: false }
      ];
      setInventory(items);

      // Load HP/Hit Dice stats
      setTempHp(data.stats?.tempHp || 0);
      setHitDice(data.stats?.hitDice !== undefined ? data.stats.hitDice : level);
      setMaxHitDice(level);
      setInspiration(data.stats?.inspiration || false);
      setDeathSaves(data.stats?.deathSaves || { successes: 0, failures: 0 });
      setConditions(data.stats?.conditions || []);

      // Set resources based on class and level
      if (charClass === "Guerreiro") {
        const diceCount = level >= 15 ? 6 : level >= 7 ? 5 : 4;
        setSuperiorityDice(data.stats?.superiorityDice !== undefined ? data.stats.superiorityDice : diceCount);
        setMaxSuperiorityDice(diceCount);
      } else if (charClass === "Bárbaro") {
        const rCount = level >= 20 ? 99 : level >= 17 ? 6 : level >= 12 ? 5 : level >= 6 ? 4 : level >= 3 ? 3 : 2;
        setRageSlots(data.stats?.rageSlots !== undefined ? data.stats.rageSlots : rCount);
        setMaxRageSlots(rCount);
      }

      // Initialize class resources
      if (charClass === "Feiticeiro") {
        const pts = level >= 2 ? level : 0;
        setSorceryPoints(data.stats?.sorceryPoints !== undefined ? data.stats.sorceryPoints : pts);
        setMaxSorceryPoints(pts);
      }
      if (charClass === "Monge") {
        const pts = level >= 2 ? level : 0;
        setKiPoints(data.stats?.kiPoints !== undefined ? data.stats.kiPoints : pts);
        setMaxKiPoints(pts);
      }
      if (charClass === "Bardo") {
        const carMod = Math.floor(((data.stats?.CAR || 10) - 10) / 2);
        const pts = Math.max(1, carMod);
        setBardicInspirations(data.stats?.bardicInspirations !== undefined ? data.stats.bardicInspirations : pts);
        setMaxBardicInspirations(pts);
      }
      if (charClass === "Clérigo" || charClass === "Paladino") {
        const pts = charClass === "Paladino" 
          ? (level >= 3 ? 1 : 0) 
          : (level >= 18 ? 3 : level >= 6 ? 2 : level >= 2 ? 1 : 0);
        setChannelDivinity(data.stats?.channelDivinity !== undefined ? data.stats.channelDivinity : pts);
        setMaxChannelDivinity(pts);
      }
      if (charClass === "Druida") {
        const pts = level >= 2 ? 2 : 0;
        setWildShapes(data.stats?.wildShapes !== undefined ? data.stats.wildShapes : pts);
        setMaxWildShapes(pts);
      }

      // Initialize spell slots
      const activeSubclass = data.subclass || data.stats?.subclass;
      const fullCasterSlots = getSpellSlotsByLevel(level, charClass, activeSubclass);
      setSpellSlots(Object.fromEntries(Array.from({ length: 9 }, (_, i) => {
        const circle = i + 1;
        const saved = data.stats?.[`spellSlots${circle}`];
        return [circle, { current: saved !== undefined ? saved : fullCasterSlots[circle], max: fullCasterSlots[circle] }];
      })));

      setLoading(false);
    };

    fetchCharacter();
  }, [params.id, router]);

  const saveCharacterChanges = async (updatedFields: any) => {
    if (!character) return;
    try {
      const mergedStats = {
        ...(character.stats || {}),
        ...(updatedFields.stats || {})
      };

      const updateData = {
        ...updatedFields,
        stats: mergedStats
      };

      const { error } = await supabase
        .from("characters")
        .update(updateData)
        .eq("id", character.id);

      if (error) throw error;

      setCharacter((prev: any) => ({
        ...prev,
        ...updateData
      }));
    } catch (e) {
      console.error("Erro ao salvar alterações do personagem:", e);
    }
  };

  const updateInspiration = (value: boolean) => {
    setInspiration(value);
    void saveCharacterChanges({ stats: { inspiration: value } });
  };

  const updateDeathSaves = (kind: "successes" | "failures", value: number) => {
    const next = { ...deathSaves, [kind]: value };
    setDeathSaves(next);
    void saveCharacterChanges({ stats: { deathSaves: next } });
  };

  const updateConditions = (next: string[]) => {
    setConditions(next);
    void saveCharacterChanges({ stats: { conditions: next } });
  };

  const generateAiImage = async (isFullBody: boolean) => {
    setGeneratingAiImage(true);
    try {
      const promptParts = [
        `race: ${character?.race || 'Humano'}`,
        `class: ${character?.char_class || character?.class_name || 'Guerreiro'}`
      ];
      if (aiHair) promptParts.push(`hair: ${aiHair}`);
      if (aiEyes) promptParts.push(`eyes: ${aiEyes}`);
      if (aiSkin) promptParts.push(`skin: ${aiSkin}`);
      if (aiBody) promptParts.push(`body type: ${aiBody}`);
      if (aiScars) promptParts.push(`scars: ${aiScars}`);
      if (aiTattoos) promptParts.push(`tattoos: ${aiTattoos}`);
      if (aiClothing) promptParts.push(`clothing: ${aiClothing}`);
      if (aiColors) promptParts.push(`main colors: ${aiColors}`);
      if (aiSymbols) promptParts.push(`symbols: ${aiSymbols}`);

      const desc = promptParts.join(", ");
      const view = isFullBody ? "full body shot" : "close-up portrait";
      const fullPrompt = `Premium D&D RPG character ${view}, ${desc}, highly detailed digital art, dark fantasy style, highly cinematic, dramatic lighting, game concept art`;

      const seed = Math.floor(Math.random() * 100000);
      const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(fullPrompt)}?width=1024&height=1024&model=flux&seed=${seed}`;
      
      await saveCharacterChanges({ image_url: url });
      setShowPortraitModal(false);
    } catch (e) {
      console.error(e);
      alert("Erro ao conjurar a imagem.");
    } finally {
      setGeneratingAiImage(false);
    }
  };

  const getHitDie = () => {
    const cls = character?.char_class || character?.class_name || "Guerreiro";
    if (cls === "Bárbaro") return 12;
    if (["Guerreiro", "Paladino", "Patrulheiro"].includes(cls)) return 10;
    if (["Mago", "Feiticeiro"].includes(cls)) return 6;
    return 8;
  };

  const calcMod = getAbilityModifier;
  const modStr = formatModifier;

  const getCharacterSpeed = (char: any) => {
    return calculateCharacterSpeed(char, inventory);
  };

  const getArmorClass = () => {
    return calculateArmorClass(character, inventory);
  };

  const handleAdjustHp = (amount: number) => {
    setHp(p => {
      const next = Math.max(0, Math.min(maxHp, p + amount));
      saveCharacterChanges({
        stats: {
          currentHp: next
        }
      });
      return next;
    });
  };
  const rollDamage = (diceStr: string, source: string) => {
    const parts = diceStr.toLowerCase().split('d');
    const count = parseInt(parts[0]) || 1;
    const sides = parseInt(parts[1]) || 6;
    const total = rollDiceTotal(count, sides);
    setRollLog(p => [{
      label: `Dano (${source})`,
      result: total,
      modifier: 0,
      sides: sides,
      total: total,
      isCrit: false,
      isFail: false
    }, ...p]);
  };

  const rollWeaponDamage = (diceCount: number, diceSides: number, modifier: number, label: string, breakdown?: any) => {
    const rolls: number[] = [];
    for (let i = 0; i < Math.max(1, diceCount); i++) {
      rolls.push(Math.floor(Math.random() * Math.max(1, diceSides)) + 1);
    }
    const diceSum = rolls.reduce((a, b) => a + b, 0);
    const total = diceSum + modifier;
    const newRoll = {
      label: diceCount > 1 ? `${label} [${rolls.join("+")}]` : label,
      result: diceSum,
      modifier,
      sides: diceSides,
      total,
      isCrit: false,
      isFail: false,
      breakdown,
    };
    setRollLog((p) => [newRoll, ...p.slice(0, 14)]);
    setActiveRoll(newRoll);
  };

  const roll = (sides: number, modifier: number = 0, label: string = "Rolagem", breakdown?: any) => {
    const result = sides > 0 ? Math.floor(Math.random() * sides) + 1 : 0;
    
    let total = result + modifier;
    let finalBreakdown = breakdown;

    if (sides === 20 && breakdown) {
      const { total: finalTotal, breakdown: builtBreakdown } = buildRollBreakdown({
        d20: result,
        abilityMod: breakdown.attr || 0,
        proficiencyBonus: breakdown.prof || 0,
        expertiseBonus: breakdown.expertise || 0,
        extraBonus: breakdown.extra || 0
      });
      total = finalTotal;
      finalBreakdown = builtBreakdown;
    }

    const isCrit = sides === 20 && result === 20;
    const isFail = sides === 20 && result === 1;
    const newRoll = { label, result, modifier: total - result, sides, total, isCrit, isFail, breakdown: finalBreakdown };
    setRollLog(p => [newRoll, ...p.slice(0, 14)]);
    setActiveRoll(newRoll);
  };

  const rollAdvantage = () => {
    const r1 = Math.floor(Math.random() * 20) + 1;
    const r2 = Math.floor(Math.random() * 20) + 1;
    const best = Math.max(r1, r2);
    const newRoll = { label: `Vantagem (${r1} vs ${r2})`, result: best, modifier: 0, sides: 20, total: best, isCrit: best === 20, isFail: false };
    setRollLog(p => [newRoll, ...p.slice(0, 14)]);
    setActiveRoll(newRoll);
  };

  const rollDisadvantage = () => {
    const r1 = Math.floor(Math.random() * 20) + 1;
    const r2 = Math.floor(Math.random() * 20) + 1;
    const worst = Math.min(r1, r2);
    const newRoll = { label: `Desvantagem (${r1} vs ${r2})`, result: worst, modifier: 0, sides: 20, total: worst, isCrit: false, isFail: worst === 1 };
    setRollLog(p => [newRoll, ...p.slice(0, 14)]);
    setActiveRoll(newRoll);
  };

  if (loading) return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6" style={{ background: "radial-gradient(ellipse at center, rgba(60,20,80,0.4) 0%, #050505 70%)" }}>
      <div className="relative w-24 h-24">
        <div className="absolute inset-0 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
        <div className="absolute inset-4 rounded-full border-2 border-purple-500/20 border-b-purple-400 animate-spin" style={{ animationDirection: "reverse", animationDuration: "1.5s" }} />
        <div className="absolute inset-0 flex items-center justify-center text-2xl"></div>
      </div>
      <p className="font-heading text-primary text-xl animate-pulse">Abrindo o Códice...</p>
    </div>
  );
  if (!character) return null;

  const stats = character.stats || { FOR: 10, DES: 10, CON: 10, INT: 10, SAB: 10, CAR: 10 };
  const profBonus = calculateProficiencyBonus(character.level || 1);
  const unarmedDmg = calculateUnarmedStrikeDamage(character);
  const theme = CLASS_THEMES[character.char_class || character.class_name] || CLASS_THEMES["Guerreiro"];
  const hpPct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  const lastRoll = rollLog[0];

  const tabs = [
    { id: "codice",   label: "Códice",   icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: "combate",  label: "Combate",  icon: <Swords className="w-3.5 h-3.5" /> },
    { id: "mochila",  label: "Mochila",  icon: <Backpack className="w-3.5 h-3.5" /> },
    ...(hasSpellbook(character.char_class || character.class_name, character.subclass || character.stats?.subclass, character.level || 1) || (character.spells && character.spells.length > 0)
      ? [{ id: "grimorio" as const, label: "Grimório", icon: <Scroll className="w-3.5 h-3.5" /> }]
      : []),
    // { id: "dados",    label: "Dados",    icon: <Dices className="w-3.5 h-3.5" /> },
    { id: "talentos", label: "Talentos", icon: <Sparkles className="w-3.5 h-3.5" /> },
  ] as const;

  return (
    <div className="min-h-screen bg-background text-text-primary relative overflow-hidden font-sans selection:bg-surface-interactive">

      {/* Background Video */}
      <OptimizedLoopVideo
        src="/videos/ficha_de_personagem.mp4"
        className="absolute inset-0 z-0 pointer-events-none select-none"
        videoClassName="object-center opacity-[0.22]"
      />
      <div className="absolute inset-0 z-0 pointer-events-none bg-[linear-gradient(180deg,rgba(7,7,11,.8),rgba(7,7,11,.7))]" />

      {/* Background Rune Pattern */}
      <div className="absolute inset-0 z-0 opacity-[0.015] pointer-events-none bg-rune-pattern" />

      {/* Atmospheric Glow Orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full pointer-events-none opacity-40 select-none"
        style={{ background: "radial-gradient(circle, rgba(15,163,127,0.06) 0%, transparent 70%)", filter: "blur(50px)" }} />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full pointer-events-none opacity-30 select-none"
        style={{ background: "radial-gradient(circle, rgba(201,168,76,0.04) 0%, transparent 70%)", filter: "blur(60px)" }} />

      {/* Top accent line */}
      <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

      {/* ── Header ── */}
      <header className="sticky top-0 z-40 backdrop-blur-xl border-b border-border bg-background/80">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button onClick={() => router.push("/dashboard")}
              className="flex items-center gap-1.5 text-xs uppercase tracking-widest font-bold text-text-secondary hover:text-text-primary transition-colors group">
              <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              Voltar
            </button>
            <div className="w-px h-4 bg-border" />
            <div className="flex items-center gap-1.5 hidden sm:flex">
              <Sword className="w-4 h-4 text-primary" />
              <span className="text-sm font-heading font-black tracking-wider text-primary uppercase">CODEX D20</span>
            </div>
            <button onClick={toggleMusic} className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[9px] font-bold transition-all bg-surface border border-border text-text-secondary hover:text-text-primary uppercase tracking-wider">
              {soundEnabled ? <Volume2 className="w-3 h-3 text-primary animate-bounce" /> : <VolumeX className="w-3 h-3 text-text-muted" />}
              Som
            </button>
          </div>
          
          <div className="overflow-x-auto scrollbar-hide max-w-[60%] sm:max-w-none">
            <div className="flex gap-1.5 snap-x snap-mandatory">
              {tabs.map(t => {
                const active = tab === t.id;
                return (
                  <button 
                    key={t.id} 
                    onClick={() => setTab(t.id as any)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap snap-start border ${
                      active 
                        ? "bg-primary text-background border-primary shadow-md" 
                        : "text-text-secondary border-transparent hover:text-text-primary hover:bg-surface/30"
                    }`}
                  >
                    {t.icon} {t.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* ── Identidade do Personagem ── */}
      <div className="container relative z-10 mx-auto px-4 py-6">
        
        {/* Identidade Header (Responsive Adapt) */}
        <div className="flex flex-col lg:flex-row items-center lg:items-start gap-6 lg:gap-8 mb-8">
          
          {/* Desktop Portrait (lg only) */}
          <div className="hidden lg:block relative shrink-0">
            <div className="relative w-56 h-72">
              {/* Glow ring */}
              <div className="absolute -inset-2 rounded-2xl opacity-40 blur-xl transition-opacity" style={{ background: `radial-gradient(circle, ${theme.accent}30, transparent 70%)` }} />
              {/* Frame */}
              <div 
                className="relative w-full h-full rounded-2xl overflow-hidden border border-border bg-surface shadow-2xl group cursor-pointer" 
                onClick={() => setShowPortraitModal(true)}
              >
                <img 
                  src={character.image_url || getRacePresetImage(character.race)} 
                  alt="Retrato" 
                  className="w-full h-full object-cover transition-transform group-hover:scale-105" 
                />
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-xs font-bold text-primary border border-border px-3 py-1.5 rounded-full bg-black/40">Alterar Retrato </span>
                </div>
              </div>
              {/* Level badge */}
              <div className="absolute -top-3 -right-3 w-10 h-10 rounded-full flex items-center justify-center text-sm font-heading font-black shadow-lg border-2 border-background bg-primary text-background">
                {character.level}
              </div>
            </div>
          </div>

          {/* Character Info & Stats (takes full width on mobile) */}
          <div className="flex-1 w-full space-y-5 text-left">
            {/* Mobile Header Row (Portrait + Title combined on mobile) */}
            <div className="flex items-center gap-4 lg:gap-0 lg:block">
              {/* Mobile Portrait (hidden on lg) */}
              <div className="lg:hidden relative shrink-0">
                <button 
                  onClick={() => setShowPortraitModal(true)} 
                  className="relative w-16 h-16 rounded-full overflow-hidden border border-border bg-surface shadow-md flex items-center justify-center"
                >
                  <img 
                    src={character.image_url || getRacePresetImage(character.race)} 
                    alt="Retrato" 
                    className="w-full h-full object-cover" 
                  />
                </button>
                <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black border border-background bg-primary text-background">
                  {character.level}
                </div>
              </div>

              {/* Name, Class & Level Details */}
              <div className="min-w-0 flex-1">
                <h1 className="text-3xl lg:text-5xl font-heading font-black leading-tight uppercase text-text-primary" style={{ background: "linear-gradient(135deg, #fff, #c9a84c)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  {character.name}
                </h1>
                <p className="text-xs lg:text-lg text-text-secondary font-medium tracking-wide uppercase mt-0.5">
                  {character.race} • {character.char_class || character.class_name}{(character.subclass || character.stats?.subclass) ? ` (${character.subclass || character.stats?.subclass})` : ""}
                </p>
              </div>
            </div>

            {/* Level up & Actions Row */}
            <div className="flex flex-wrap gap-2 items-center">
              <button
                onClick={() => {
                  setLevelUpHpGained(null);
                  setLevelUpSummary([]);
                  setLevelUpSummaryObj(null);
                  setShowLevelUpModal(true);
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-background transition-all hover:scale-105 active:scale-95 shadow-md flex items-center gap-1.5"
                style={{ background: "var(--grad-gold)" }}
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" /> Subir de Nível
              </button>
              
              <button 
                onClick={() => setShowPortraitModal(true)}
                className="lg:hidden px-3.5 py-2 rounded-xl text-xs font-bold bg-surface border border-border text-text-secondary hover:text-text-primary transition-all flex items-center gap-1.5 shadow-sm"
              >
                <Camera className="w-3.5 h-3.5" /> Mudar Foto
              </button>
            </div>

            {/* HP Card & Stats Grid (Highly optimized for Mobile & Desktop) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* HP Card (1 col) */}
              <div className="md:col-span-1 rounded-2xl p-5 border border-border bg-surface/50 backdrop-blur-xl relative overflow-hidden group shadow-xl flex flex-col justify-between">
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-red-500/5 rounded-full blur-3xl pointer-events-none" />
                <div className="flex items-center justify-between mb-3 relative z-10">
                  <div className="flex items-center gap-2">
                    <Heart className={`w-4 h-4 ${hpPct <= 30 ? "text-red-500 animate-pulse drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]" : "text-rose-400"}`} fill={hpPct <= 30 ? "#ef4444" : "transparent"} />
                    <span className="text-xs text-text-secondary uppercase tracking-widest font-black">Pontos de Vida</span>
                  </div>
                  {hpPct <= 30 && <span className="text-[9px] text-red-400 font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-red-500/10 border border-red-500/20 animate-pulse">Crítico</span>}
                </div>
                
                <div className="flex items-center justify-between gap-4 relative z-10 mb-4">
                  <div className="flex gap-1.5">
                    <button onClick={() => handleAdjustHp(-5)} className="w-10 h-10 rounded-xl bg-surface border border-border text-red-400 hover:bg-red-500/10 transition-all text-xs font-black flex items-center justify-center active:scale-90 shadow-md">-5</button>
                    <button onClick={() => handleAdjustHp(-1)} className="w-10 h-10 rounded-xl bg-surface border border-border text-red-400 hover:bg-red-500/10 transition-all text-sm font-black flex items-center justify-center active:scale-90 shadow-md">-1</button>
                  </div>
                  
                  <div className="text-center flex-1 flex flex-col items-center justify-center relative">
                    {hp === 0 ? (
                      <div className="flex flex-col items-center animate-pulse gap-2 py-1">
                        <p className="text-[10px] uppercase tracking-widest font-bold text-red-500 mb-1">Testes de Morte</p>
                        <div className="flex items-center gap-4">
                          <div className="flex gap-1.5">
                            {[1, 2, 3].map(i => (
                              <button aria-label={`${i} sucesso${i > 1 ? "s" : ""} contra a morte`} key={`succ-${i}`} onClick={() => updateDeathSaves("successes", deathSaves.successes === i ? i - 1 : i)} className={`w-3.5 h-3.5 rounded-full border transition-all ${deathSaves.successes >= i ? 'bg-emerald-500 border-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-black/60 border-zinc-700'}`} />
                            ))}
                          </div>
                          <Heart className="w-5 h-5 text-zinc-600/50" />
                          <div className="flex gap-1.5">
                            {[1, 2, 3].map(i => (
                              <button aria-label={`${i} falha${i > 1 ? "s" : ""} contra a morte`} key={`fail-${i}`} onClick={() => updateDeathSaves("failures", deathSaves.failures === i ? i - 1 : i)} className={`w-3.5 h-3.5 rounded-full border transition-all ${deathSaves.failures >= i ? 'bg-red-500 border-red-400 shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'bg-black/60 border-zinc-700'}`} />
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className={`text-4xl lg:text-5xl font-heading font-black tracking-tighter ${hpPct <= 30 ? "text-red-400" : hpPct <= 60 ? "text-yellow-400" : "text-emerald-400"}`}>
                          {hp}
                        </div>
                        <div className="text-text-secondary text-[9px] font-black tracking-widest mt-1 bg-background/80 px-2.5 py-0.5 rounded-full border border-border">
                          MÁX {maxHp}
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex gap-1.5">
                    <button onClick={() => handleAdjustHp(1)} className="w-10 h-10 rounded-xl bg-surface border border-border text-emerald-400 hover:bg-emerald-500/10 transition-all text-sm font-black flex items-center justify-center active:scale-90 shadow-md">+1</button>
                    <button onClick={() => handleAdjustHp(5)} className="w-10 h-10 rounded-xl bg-surface border border-border text-emerald-400 hover:bg-emerald-500/10 transition-all text-xs font-black flex items-center justify-center active:scale-90 shadow-md">+5</button>
                  </div>
                </div>

                {/* HP bar */}
                <div className="h-1.5 w-full rounded-full overflow-hidden bg-background border border-border relative z-10">
                  <div className="h-full rounded-full transition-all duration-700 ease-out relative"
                    style={{ 
                      width: `${hpPct}%`, 
                      background: hpPct > 60 ? "linear-gradient(90deg, #059669, #34d399)" : hpPct > 30 ? "linear-gradient(90deg, #ca8a04, #fde047)" : "linear-gradient(90deg, #dc2626, #fca5a5)",
                      boxShadow: hpPct <= 30 ? "0 0 10px #ef4444" : "none"
                    }}>
                    <div className="absolute top-0 right-0 bottom-0 w-10 bg-gradient-to-r from-transparent to-white/10" />
                  </div>
                </div>
              </div>

              {/* Stats Grid (2 cols on desktop, responsive layout) */}
              <div className="md:col-span-2 grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {/* CA */}
                <div className="rounded-2xl p-3 border border-border bg-surface/50 backdrop-blur-xl flex flex-col items-center justify-center text-center shadow-lg hover:border-primary/30 transition-colors">
                  <Shield className="w-4 h-4 text-blue-400 mb-1" />
                  <p className="text-[9px] text-text-secondary uppercase tracking-widest font-black">CA</p>
                  <p className="text-2xl font-heading font-black text-blue-400 mt-0.5">{getArmorClass()}</p>
                </div>

                {/* Iniciativa */}
                <button 
                  onClick={() => {
                    const initMod = calculateInitiative(character);
                    const baseDesMod = calcMod(stats.DES || 10);
                    roll(20, initMod, "Iniciativa", { attr: baseDesMod, extra: initMod - baseDesMod });
                  }}
                  className="rounded-2xl p-3 border border-border bg-surface/50 backdrop-blur-xl flex flex-col items-center justify-center text-center transition-all hover:scale-105 active:scale-95 cursor-pointer group shadow-lg"
                >
                  <Zap className="w-4 h-4 text-yellow-400 mb-1 group-hover:animate-pulse" />
                  <p className="text-[9px] text-text-secondary uppercase tracking-widest font-black group-hover:text-yellow-400/70 transition-colors">Iniciativa</p>
                  <p className="text-2xl font-heading font-black text-yellow-400 mt-0.5">{modStr(calculateInitiative(character))}</p>
                </button>

                {/* Proficiência */}
                <div className="rounded-2xl p-3 border border-border bg-surface/50 backdrop-blur-xl flex flex-col items-center justify-center text-center shadow-lg">
                  <Star className="w-4 h-4 text-primary mb-1" />
                  <p className="text-[9px] text-text-secondary uppercase tracking-widest font-black">Prof.</p>
                  <p className="text-2xl font-heading font-black text-primary mt-0.5">+{profBonus}</p>
                </div>

                {/* Percepção Passiva */}
                <div className="rounded-2xl p-3 border border-border bg-surface/50 backdrop-blur-xl flex flex-col items-center justify-center text-center shadow-lg">
                  <Eye className="w-4 h-4 text-sky-400 mb-1" />
                  <p className="text-[9px] text-text-secondary uppercase tracking-widest font-black">Perc. Pas.</p>
                  <p className="text-2xl font-heading font-black text-sky-400 mt-0.5">
                    {10 + calculateSkillBonus(character, "Percepção", 0).total + (hasFeat(character, ["Observador", "Observant", "Observer"]) ? 5 : 0)}
                  </p>
                </div>

                {/* Deslocamento */}
                <button 
                  onClick={() => {
                    const current = getCharacterSpeed(character);
                    const input = window.prompt("Defina o deslocamento em metros (ex: 9, 7.5, 12):", current.toString());
                    if (input !== null) {
                      const val = parseFloat(input);
                      if (!isNaN(val) && val > 0) {
                        saveCharacterChanges({ stats: { customSpeed: val } });
                      }
                    }
                  }}
                  className="rounded-2xl p-3 border border-border bg-surface/50 backdrop-blur-xl flex flex-col items-center justify-center text-center transition-all hover:scale-105 active:scale-95 cursor-pointer group shadow-lg"
                >
                  <Wind className="w-4 h-4 text-emerald-400 mb-1 group-hover:animate-pulse" />
                  <p className="text-[9px] text-text-secondary uppercase tracking-widest font-black group-hover:text-emerald-400/70 transition-colors">Desloc.</p>
                  <p className="text-2xl font-heading font-black text-emerald-400 mt-0.5 font-mono">
                    {getCharacterSpeed(character)}m
                  </p>
                </button>

                {/* Inspiração */}
                <button 
                  onClick={() => updateInspiration(!inspiration)}
                  aria-pressed={inspiration}
                  className={`rounded-2xl p-3 border flex flex-col items-center justify-center text-center transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-lg ${inspiration ? 'shadow-[0_0_15px_rgba(201,168,76,0.25)]' : ''}`} 
                  style={{ 
                    background: inspiration ? "linear-gradient(135deg, rgba(201,168,76,0.2), rgba(201,168,76,0.1))" : "rgba(8, 33, 31, 0.4)", 
                    borderColor: inspiration ? "rgba(201,168,76,0.5)" : "var(--color-border)" 
                  }}>
                  <Sparkles className={`w-4 h-4 mb-1 ${inspiration ? 'text-primary animate-pulse' : 'text-text-muted'}`} />
                  <p className={`text-[9px] uppercase tracking-widest font-black ${inspiration ? 'text-primary' : 'text-text-muted'}`}>Inspiração</p>
                  <div className={`w-3.5 h-3.5 mt-1 rounded-full border ${inspiration ? 'border-primary bg-primary/20' : 'border-border bg-transparent'}`} />
                </button>
              </div>

            </div>

            {/* Condições ativas */}
            {conditions.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border">
                {conditions.map(c => {
                  const cond = CONDITIONS.find(x => x.name === c);
                  return (
                    <button key={c} onClick={() => updateConditions(conditions.filter(x => x !== c))}
                      className="flex items-center gap-1 text-[10px] px-2.5 py-1 rounded-lg border border-red-500/20 bg-red-500/5 text-red-300 hover:bg-red-500/10 transition-colors shadow-sm font-bold uppercase tracking-wider">
                      {cond?.icon} {c} <X className="w-2.5 h-2.5 text-red-400/70" />
                    </button>
                  );
                })}
              </div>
            )}

          </div>
        </div>
        {/* ═══ ABA: CÓDICE (Atributos + Ações) ═══ */}
        {tab === "codice" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">

            {/* Atributos */}
            <div className="lg:col-span-2">
              <h2 className="text-lg font-heading font-bold text-primary uppercase font-heading tracking-widest text-xs mb-4 flex items-center gap-2">
                <div className="h-px flex-1 bg-gradient-to-r from-primary/40 to-transparent" />
                Atributos
                <div className="h-px flex-1 bg-gradient-to-l from-primary/40 to-transparent lg:hidden" />
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-3">
                {['FOR', 'DES', 'CON', 'INT', 'SAB', 'CAR'].map(attr => {
                  const val = stats[attr] || 10;
                  const mod = calcMod(val);
                  const info = ATTR_INFO[attr];
                  const Icon = info?.icon || Star;
                  return (
                    <div key={attr} className="relative"
                      onMouseEnter={() => setHoveredAttr(attr)}
                      onMouseLeave={() => setHoveredAttr(null)}>
                      <button
                        onClick={() => roll(20, mod, `Teste de ${info?.name || attr}`, { attr: mod })}
                        className="w-full rounded-xl p-2 lg:p-3 border border-border rounded-xl text-center bg-surface/50 hover:bg-surface hover:border-border-strong group transition-all hover:scale-[1.03] active:scale-100"
                        style={{
                          background: "var(--color-surface)",
                          borderColor: hoveredAttr === attr ? "var(--color-primary)" : "var(--color-border)",
                          boxShadow: hoveredAttr === attr ? "var(--shadow-gold)" : "none"
                        }}>
                        <Icon className={`w-4 h-4 mx-auto mb-1.5 ${info?.color || "text-primary"} opacity-70 group-hover:opacity-100 transition-opacity`} />
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-0.5">{attr}</p>
                        <p className={`text-2xl font-heading font-black ${info?.color || "text-primary"}`}>{modStr(mod)}</p>
                        <p className="text-[10px] text-gray-600 mt-1 bg-black/30 rounded-full px-2 inline-block">{val}</p>
                      </button>

                      {hoveredAttr === attr && (
                        <div className="absolute z-50 bottom-full mb-3 left-1/2 -translate-x-1/2 w-64 bg-surface-elevated border border-border-strong rounded-2xl shadow-lg pointer-events-none">
                          <div className="px-4 py-3 border-b border-white/5 bg-gradient-to-r from-primary/10 to-transparent">
                            <div className="flex items-center gap-2">
                              <Icon className={`w-4 h-4 ${info?.color}`} />
                              <p className="font-heading font-bold text-white text-sm">{info?.name}</p>
                              <span className={`ml-auto text-sm font-heading font-black ${info?.color}`}>{modStr(mod)}</span>
                            </div>
                          </div>
                          <div className="px-4 py-3 space-y-2">
                            <p className="text-xs text-gray-300 leading-relaxed">{info?.description}</p>
                            <div className="border-t border-white/5 pt-2">
                              <p className="text-xs text-primary/50 font-bold uppercase tracking-wider mb-1">Exemplos</p>
                              <p className="text-xs text-gray-500 italic">{info?.examples}</p>
                            </div>
                            <p className="text-xs text-primary/40 text-center pt-1">Clique para rolar d20{modStr(mod)}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Perícias */}
            <div className="lg:col-span-4">
              <h2 className="text-xs font-heading font-bold text-primary/60 uppercase tracking-widest mb-4 flex items-center gap-2">
                <div className="h-px flex-1 bg-gradient-to-r from-primary/30 to-transparent" />
                Perícias
                <div className="h-px flex-1 bg-gradient-to-l from-primary/30 to-transparent" />
              </h2>
              <div className="space-y-1">
                {SKILLS.map(skill => {
                  const skillDetails = calculateSkillBonus(character, skill.name, 0);
                  const isProf = skillDetails.isProficient;
                  const isExpt = skillDetails.hasExpertise;
                  const appliedProf = isProf || isExpt ? skillDetails.profBonus : 0;
                  const appliedExpt = isExpt ? skillDetails.profBonus : 0;
                  const appliedExtra = skillDetails.total - skillDetails.baseMod - appliedProf - appliedExpt;
                  return (
                    <button key={skill.name} onClick={() => roll(20, skillDetails.total, `${skill.name}${isExpt ? " (Expt.)" : isProf ? " (Prof.)" : ""}`, { attr: skillDetails.baseMod, prof: appliedProf, expertise: appliedExpt, extra: appliedExtra })}
                      className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg border text-left transition-all hover:scale-[1.01] active:scale-100 group"
                      style={{ background: isExpt ? "rgba(156,128,51,0.08)" : isProf ? "rgba(156,128,51,0.04)" : "rgba(255,255,255,0.02)", borderColor: isExpt ? "rgba(156,128,51,0.4)" : isProf ? "rgba(156,128,51,0.25)" : "rgba(255,255,255,0.05)" }}>
                      <span className="text-xs font-medium text-gray-300 group-hover:text-white transition-colors truncate">
                        {skill.name} <span className="text-[9px] text-gray-500">({skill.attr})</span>
                      </span>
                      <span className={`font-heading font-bold text-sm text-right shrink-0 ${isExpt ? "text-amber-400" : isProf ? "text-primary" : "text-gray-500"}`}>
                        {modStr(skillDetails.total)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ações */}
            <div className="lg:col-span-6 space-y-6">

              {/* Ataques */}
              <div>
                <h2 className="text-xs font-heading font-bold text-primary/60 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <div className="h-px flex-1 bg-gradient-to-r from-primary/30 to-transparent" />
                  Ataques & Combate
                  <div className="h-px flex-1 bg-gradient-to-l from-primary/30 to-transparent" />
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {inventory.filter((item) => item.type === "Arma" && item.equipped).map((weapon, wIdx) => {
                    const wCombat = computeWeaponCombatStats(weapon, character, inventory, isRaging);
                    return (
                      <div key={`${weapon.name}-${wIdx}`} className="rounded-2xl overflow-hidden border border-red-500/20 bg-surface/50">
                        <div className="px-4 py-3 border-b border-red-500/10 bg-red-500/5">
                          <p className="font-heading font-bold text-red-300 flex items-center gap-2 truncate"><Sword className="w-4 h-4 shrink-0 text-red-400" /> {weapon.name}</p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {wCombat.abilityUsed} {modStr(wCombat.abilityMod)} • {wCombat.spec.label}{modStr(wCombat.damageBonus)}
                          </p>
                        </div>
                        <div className="p-3 flex gap-2">
                          <button onClick={() => roll(20, wCombat.hitBonus, `Acerto (${weapon.name})`, { attr: wCombat.abilityMod, prof: profBonus, ...(wCombat.archeryBonus ? { extra: wCombat.archeryBonus } : {}) })}
                            className="flex-1 py-2 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90 hover:scale-[1.02] active:scale-100"
                            style={{ background: "linear-gradient(135deg, rgba(239,68,68,0.8), rgba(220,38,38,0.8))" }}>
                            Acerto {modStr(wCombat.hitBonus)}
                          </button>
                          <button onClick={() => rollWeaponDamage(wCombat.spec.diceCount, wCombat.spec.diceSides, wCombat.damageBonus, `Dano (${weapon.name})`, { attr: wCombat.abilityMod, extra: wCombat.rageBonus + wCombat.duelingBonus })}
                            className="flex-1 py-2 rounded-xl text-sm font-bold text-red-300 border border-red-500/30 transition-all hover:bg-red-500/15 hover:scale-[1.02] active:scale-100">
                            Dano {wCombat.spec.label}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  <div className="rounded-2xl overflow-hidden border border-red-500/20 bg-surface/50">
                    <div className="px-4 py-3 border-b border-red-500/10 bg-red-500/5">
                      <p className="font-heading font-bold text-red-400 flex items-center gap-2"><Sword className="w-4 h-4" /> Ataque Desarmado</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Corpo a corpo • {unarmedDmg.isMonk ? `${unarmedDmg.dice} + ${unarmedDmg.fixed}` : `Fixo: ${unarmedDmg.display}`}
                      </p>
                    </div>
                    <div className="p-3 flex gap-2">
                      <button onClick={() => {
                        const baseAttackMod = unarmedDmg.isMonk ? Math.max(calcMod(stats.FOR), calcMod(stats.DES)) : calcMod(stats.FOR);
                        roll(20, baseAttackMod + profBonus, "Ataque Desarmado (Acerto)", { attr: baseAttackMod, prof: profBonus });
                      }}
                        className="flex-1 py-2 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90 hover:scale-[1.02] active:scale-100"
                        style={{ background: "linear-gradient(135deg, rgba(239,68,68,0.8), rgba(220,38,38,0.8))" }}>
                        Acerto {modStr((unarmedDmg.isMonk ? Math.max(calcMod(stats.FOR), calcMod(stats.DES)) : calcMod(stats.FOR)) + profBonus)}
                      </button>
                      <button onClick={() => {
                        if (unarmedDmg.isMonk) {
                          const baseAttackMod = Math.max(calcMod(stats.FOR), calcMod(stats.DES));
                          const dieSize = getUnarmedDamageDie(character.char_class || character.class_name, character.level || 1);
                          roll(dieSize, baseAttackMod, "Ataque Desarmado (Dano)", { attr: baseAttackMod });
                        } else {
                          // flat damage 1 + FOR modifier, no dice (roll 0-sided dice)
                          roll(0, unarmedDmg.fixed, "Ataque Desarmado (Dano)", { extra: unarmedDmg.fixed });
                        }
                      }}
                        className="flex-1 py-2 rounded-xl text-sm font-bold text-red-300 border border-red-500/30 transition-all hover:bg-red-500/15 hover:scale-[1.02] active:scale-100">
                        Dano {unarmedDmg.isMonk ? `${unarmedDmg.dice}` : `${unarmedDmg.display}`}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Salvaguardas */}
              <div>
                <h2 className="text-xs font-heading font-bold text-primary/60 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <div className="h-px flex-1 bg-gradient-to-r from-primary/30 to-transparent" />
                  Salvaguardas
                  <div className="h-px flex-1 bg-gradient-to-l from-primary/30 to-transparent" />
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2">
                  {Object.entries(stats).filter(([attr]) => ["FOR","DES","CON","INT","SAB","CAR"].includes(attr)).map(([attr, val]: [string, any]) => {
                    const saveDetails = calculateSavingThrowBonus(character, attr, 0);
                    const info = ATTR_INFO[attr];
                    const Icon = info?.icon || Star;
                    return (
                      <button key={attr} onClick={() => roll(20, saveDetails.total, `Salvaguarda de ${info?.name || attr}`, { attr: saveDetails.baseMod, prof: saveDetails.isProficient ? saveDetails.profBonus : 0, extra: saveDetails.extraBonus })}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all hover:scale-[1.02] active:scale-100 group"
                        style={{ background: saveDetails.isProficient ? "rgba(201,168,76,0.08)" : "var(--color-surface)", borderColor: saveDetails.isProficient ? "var(--color-border-strong)" : "var(--color-border)" }}>
                        <Icon className={`w-4 h-4 ${info?.color} opacity-60 group-hover:opacity-100 transition-opacity shrink-0`} />
                        <span className="text-xs text-gray-400 group-hover:text-gray-200 transition-colors flex-1 font-medium">
                          {attr} {saveDetails.isProficient && <span className="text-primary text-[9px] ml-1">●</span>}
                        </span>
                        <span className={`font-heading font-bold text-sm ${saveDetails.isProficient ? "text-primary" : info?.color}`}>{modStr(saveDetails.total)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Condições */}
              <div>
                <h2 className="text-xs font-heading font-bold text-primary/60 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <div className="h-px flex-1 bg-gradient-to-r from-primary/30 to-transparent" />
                  Condições
                  <div className="h-px flex-1 bg-gradient-to-l from-primary/30 to-transparent" />
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                  {CONDITIONS.map(c => {
                    const active = conditions.includes(c.name);
                    return (
                      <button key={c.name} aria-pressed={active} onClick={() => updateConditions(active ? conditions.filter(x => x !== c.name) : [...conditions, c.name])}
                        title={c.desc}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm text-left transition-all hover:scale-[1.02] active:scale-100 ${active ? "border-red-500/50" : "border-white/5 hover:border-white/15"}`}
                        style={{ background: active ? "rgba(239,68,68,0.1)" : "var(--color-surface)", borderColor: active ? "rgba(239,68,68,0.4)" : "var(--color-border)" }}>
                        <span className="text-lg leading-none">{c.icon}</span>
                        <span className={`text-xs font-medium ${active ? "text-red-300" : "text-gray-400"}`}>{c.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Roll log */}
              {rollLog.length > 0 && (
                <div>
                  <h2 className="text-xs font-heading font-bold text-primary/60 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <div className="h-px flex-1 bg-gradient-to-r from-primary/30 to-transparent" />
                    Últimas Rolagens
                    <div className="h-px flex-1 bg-gradient-to-l from-primary/30 to-transparent" />
                  </h2>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {rollLog.map((r, i) => (
                      <div key={i} className={`flex flex-col px-4 py-2 rounded-xl border text-sm transition-all ${
                        i === 0 ? "border-primary/30" : "border-white/5"
                      } ${r.isCrit ? "border-yellow-500/50" : r.isFail ? "border-red-500/30" : ""}`}
                        style={{ background: i === 0 ? "rgba(156,128,51,0.1)" : "rgba(255,255,255,0.02)" }}>
                        <div className="flex justify-between w-full items-center">
                          <span className={`text-xs ${i === 0 ? "text-gray-200" : "text-gray-500"} font-bold`}>{r.label}</span>
                          <span className={`text-lg font-black ${r.isCrit ? "text-yellow-400" : r.isFail ? "text-red-400" : (i === 0 ? "text-white" : "text-gray-400")}`}>{r.total}</span>
                        </div>
                        {r.breakdown ? (
                          <div className="flex justify-between w-full mt-1 text-[10px] text-gray-500 border-t border-white/5 pt-1 uppercase font-bold tracking-widest">
                            <span>d{r.sides}: {r.result}</span>
                            {r.breakdown.attr !== undefined && <span>Mod: {modStr(r.breakdown.attr)}</span>}
                            {r.breakdown.prof !== undefined && <span>Prof: {modStr(r.breakdown.prof)}</span>}
                            {r.breakdown.extra !== undefined && <span>Extra: {modStr(r.breakdown.extra)}</span>}
                          </div>
                        ) : (r.modifier !== 0 && (
                          <div className="flex justify-between w-full mt-1 text-[10px] text-gray-500 border-t border-white/5 pt-1 uppercase font-bold tracking-widest">
                            <span>d{r.sides}: {r.result}</span>
                            <span>Mod: {modStr(r.modifier)}</span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Características Raciais, de Classe e de Antecedente */}
              {((Array.isArray(character.features) && character.features.length > 0) || character.stats?.background_feature) && (
                <div className="text-left">
                  <h2 className="text-xs font-heading font-bold text-primary/60 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <div className="h-px flex-1 bg-gradient-to-r from-primary/30 to-transparent" />
                    Características & Habilidades
                    <div className="h-px flex-1 bg-gradient-to-l from-primary/30 to-transparent" />
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {character.stats?.background_feature?.name && (
                      <div className="p-3 rounded-xl border border-amber-500/20 bg-amber-950/10">
                        <p className="text-xs font-bold text-amber-300">{character.stats.background_feature.name} <span className="text-[9px] uppercase text-amber-500/80">(Antecedente)</span></p>
                        {character.stats.background_feature.desc && (
                          <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">{character.stats.background_feature.desc}</p>
                        )}
                      </div>
                    )}
                    {(character.features || []).map((feat: any, fIdx: number) => {
                      const fName = typeof feat === "string" ? feat : feat?.name;
                      const fDesc = typeof feat === "string" ? "" : feat?.desc;
                      if (!fName) return null;
                      return (
                        <div key={`feat-${fIdx}`} className="p-3 rounded-xl border border-border bg-surface/50">
                          <p className="text-xs font-bold text-primary">{fName}</p>
                          {fDesc && <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">{fDesc}</p>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Idiomas, Ferramentas e Prelúdio */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left">
                <div className="p-4 rounded-2xl border border-border bg-surface/50 space-y-2">
                  <p className="text-[10px] font-heading font-bold text-primary uppercase tracking-widest">Proficiências & Idiomas</p>
                  <div className="space-y-1.5 text-xs text-gray-300">
                    <p><span className="text-gray-500 font-bold">Idiomas:</span> {(character.languages || character.stats?.languages || ["Comum"]).join(", ")}</p>
                    {(character.tools?.length > 0 || character.stats?.tools?.length > 0) && (
                      <p><span className="text-gray-500 font-bold">Ferramentas:</span> {(character.tools || character.stats?.tools || []).join(", ")}</p>
                    )}
                    {(character.vehicles?.length > 0 || character.stats?.vehicles?.length > 0) && (
                      <p><span className="text-gray-500 font-bold">Veículos:</span> {(character.vehicles || character.stats?.vehicles || []).join(", ")}</p>
                    )}
                    {character.stats?.alignment && (
                      <p><span className="text-gray-500 font-bold">Alinhamento:</span> {character.stats.alignment}</p>
                    )}
                  </div>
                </div>

                {character.lore && (
                  <div className="p-4 rounded-2xl border border-border bg-surface/50 space-y-2">
                    <p className="text-[10px] font-heading font-bold text-primary uppercase tracking-widest">Crônica & Prelúdio</p>
                    <p className="text-xs text-gray-300 font-serif italic leading-relaxed line-clamp-5">{character.lore}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}



        {/* ═══ ABA: COMBATE ═══ */}
        {tab === "combate" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
            {/* Coluna Principal (span 2) */}
            <div className="lg:col-span-2 space-y-6">
              {/* HP Panel */}
              <CombatHealthPanel
                hp={hp}
                setHp={setHp}
                maxHp={maxHp}
                tempHp={tempHp}
                setTempHp={setTempHp}
                saveCharacterChanges={saveCharacterChanges}
                character={character}
                setHpHistoryList={setHpHistoryList}
                setShowHpHistoryModal={setShowHpHistoryModal}
              />

              {/* Combat Stats Grid */}
              <CombatStatsGrid
                character={character}
                getArmorClass={getArmorClass}
                getCharacterSpeed={getCharacterSpeed}
                saveCharacterChanges={saveCharacterChanges}
                roll={roll}
              />

              {/* Attacks Panel */}
              <CombatAttacksPanel
                character={character}
                inventory={inventory}
                stats={stats}
                calcMod={calcMod}
                isRaging={isRaging}
                profBonus={profBonus}
                roll={roll}
                rollWeaponDamage={rollWeaponDamage}
              />

              {/* Quick Actions / Healing Panel */}
              <CombatQuickActions
                character={character}
                inventory={inventory}
                setInventory={setInventory}
                saveCharacterChanges={saveCharacterChanges}
                spellSlots={spellSlots}
                setSpellSlots={setSpellSlots}
                hp={hp}
                setHp={setHp}
                maxHp={maxHp}
                profBonus={profBonus}
                calcMod={calcMod}
                stats={stats}
                roll={roll}
                setRollLog={setRollLog}
              />

              {/* Class Resources Panel */}
              <CombatResourcesPanel
                character={character}
                level={level}
                charClass={charClass}
                stats={stats}
                saveCharacterChanges={saveCharacterChanges}
                setTab={setTab}
                profBonus={profBonus}
                calcMod={calcMod}
                setRollLog={setRollLog}
                
                superiorityDice={superiorityDice}
                setSuperiorityDice={setSuperiorityDice}
                maxSuperiorityDice={maxSuperiorityDice}
                
                sorceryPoints={sorceryPoints}
                setSorceryPoints={setSorceryPoints}
                maxSorceryPoints={maxSorceryPoints}
                
                kiPoints={kiPoints}
                setKiPoints={setKiPoints}
                maxKiPoints={maxKiPoints}
                
                bardicInspirations={bardicInspirations}
                setBardicInspirations={setBardicInspirations}
                maxBardicInspirations={maxBardicInspirations}
                
                channelDivinity={channelDivinity}
                setChannelDivinity={setChannelDivinity}
                maxChannelDivinity={maxChannelDivinity}
                
                wildShapes={wildShapes}
                setWildShapes={setWildShapes}
                maxWildShapes={maxWildShapes}
              />
            </div>

            {/* Coluna Lateral Right (span 1) */}
            <div className="lg:col-span-1 space-y-6">
              {/* Toggles e Estados Temporários */}
              <CombatStatesPanel
                character={character}
                charClass={charClass}
                stats={stats}
                saveCharacterChanges={saveCharacterChanges}
                level={level}
                profBonus={profBonus}
                setRollLog={setRollLog}
                
                isRaging={isRaging}
                setIsRaging={setIsRaging}
                rageSlots={rageSlots}
                setRageSlots={setRageSlots}
                maxRageSlots={maxRageSlots}
              />

              {/* Rests Panel */}
              <CombatRestPanel
                character={character}
                maxHp={maxHp}
                hitDice={hitDice}
                maxHitDice={maxHitDice}
                setHp={setHp}
                setHitDice={setHitDice}
                saveCharacterChanges={saveCharacterChanges}
                setRollLog={setRollLog}
                
                setSuperiorityDice={setSuperiorityDice}
                maxSuperiorityDice={maxSuperiorityDice}
                setRageSlots={setRageSlots}
                maxRageSlots={maxRageSlots}
                setSpellSlots={setSpellSlots}
                setSorceryPoints={setSorceryPoints}
                maxSorceryPoints={maxSorceryPoints}
                setKiPoints={setKiPoints}
                maxKiPoints={maxKiPoints}
                setBardicInspirations={setBardicInspirations}
                maxBardicInspirations={maxBardicInspirations}
                setChannelDivinity={setChannelDivinity}
                maxChannelDivinity={maxChannelDivinity}
                setWildShapes={setWildShapes}
                maxWildShapes={maxWildShapes}

                onShortRestClick={() => setShowShortRestModal(true)}
              />

              {/* Conditions Toggle Panel */}
              <CombatConditionsPanel
                conditions={conditions}
                setConditions={(action) => {
                  const next = typeof action === "function" ? action(conditions) : action;
                  updateConditions(next);
                }}
              />

              {/* Combat Roll Log */}
              <CombatLogPanel rollLog={rollLog} />
            </div>
          </div>
        )}

        {/* ═══ ABA: MOCHILA (Inventory) ═══ */}
        {tab === "mochila" && (
          <div className="max-w-2xl space-y-6">
            <div className="rounded-2xl p-4 border border-border text-left bg-surface/50">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Carga da Mochila</span>
                <span className="text-xs text-primary font-bold">
                  {inventory.reduce((acc, item) => acc + (Number(item.weight) || 0) * (Number(item.amount) || 1), 0).toFixed(1)} / {(stats.FOR || 10) * 15} lbs
                </span>
              </div>
              <div className="h-2 rounded-full overflow-hidden bg-background">
                <div className="h-full rounded-full transition-all bg-primary"
                  style={{
                    width: `${Math.min(100, (inventory.reduce((acc, item) => acc + (Number(item.weight) || 0) * (Number(item.amount) || 1), 0) / ((stats.FOR || 10) * 15)) * 100)}%`
                  }}
                />
              </div>
              <p className="text-[10px] text-gray-600 mt-1.5 leading-normal">Se o peso exceder o limite (FOR * 15 libras), seu personagem fica sobrecarregado.</p>
            </div>

            {/* Add Item form + Catalog */}
            <div className="rounded-2xl p-4 border border-border bg-surface/50 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-primary font-bold uppercase tracking-wider">Mochila / Adicionar Item</p>
                <button
                  onClick={() => setShowEquipmentCatalog(!showEquipmentCatalog)}
                  className="text-xs px-3 py-1.5 rounded-lg border border-[#c9a84c]/50 bg-[#1a1a2e] text-[#c9a84c] hover:bg-[#c9a84c]/10 transition-colors font-bold flex items-center gap-1.5 shadow-[0_0_10px_rgba(201,168,76,0.15)]"
                >
                  {showEquipmentCatalog ? " Fechar Loja" : " Loja / Catálogo Geral"}
                </button>
              </div>

              {showEquipmentCatalog && (
                <div className="border border-primary/15 rounded-xl overflow-hidden bg-black/30">
                  <div className="p-3 border-b border-white/5">
                    <Input
                      placeholder="Buscar equipamento..."
                      value={equipCatalogSearch}
                      onChange={e => setEquipCatalogSearch(e.target.value)}
                      className="bg-background border-border text-xs h-8 text-text-primary rounded-xl"
                    />
                    <div className="flex gap-1 mt-2">
                      {(["armas", "armaduras", "outros"] as const).map(t => (
                        <button key={t} onClick={() => setEquipCatalogTab(t)}
                          className={`text-[10px] px-2.5 py-1 rounded-full border font-bold uppercase transition-all ${
                            equipCatalogTab === t ? "bg-primary text-black border-primary" : "border-white/10 text-gray-400 hover:border-white/30"
                          }`}>
                          {t === "armas" ? " Armas" : t === "armaduras" ? " Armaduras" : " Outros"}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="max-h-60 overflow-y-auto">
                    {(() => {
                      const allItems = equipCatalogTab === "armas"
                        ? [...DND_EQUIPMENT_CATALOG.weapons_simple_melee, ...DND_EQUIPMENT_CATALOG.weapons_simple_ranged, ...DND_EQUIPMENT_CATALOG.weapons_martial_melee, ...DND_EQUIPMENT_CATALOG.weapons_martial_ranged]
                        : equipCatalogTab === "armaduras"
                        ? [...DND_EQUIPMENT_CATALOG.armor, ...DND_EQUIPMENT_CATALOG.shields]
                        : DND_EQUIPMENT_CATALOG.adventuring_gear;
                        
                      const formatOfficialPrice = (item: any) => {
                        const p = Number(item.price);
                        if (!isNaN(p) && p > 0) {
                          if (p >= 1) return `${p} PO`;
                          if (p >= 0.1) return `${Math.round(p * 10)} PP`;
                          return `${Math.max(1, Math.round(p * 100))} PC`;
                        }
                        return "1 PO";
                      };

                      return allItems
                        .filter(item => item.name.toLowerCase().includes(equipCatalogSearch.toLowerCase()) || (item.desc && item.desc.toLowerCase().includes(equipCatalogSearch.toLowerCase())))
                        .map((item: any, idx: number) => (
                          <div key={idx} className="w-full text-left flex items-center gap-3 px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors group">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-bold text-[#e8dfc0]">{item.name}</p>
                              <p className="text-[10px] text-gray-500 mb-1">{item.desc || "Item de Aventura"}</p>
                              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-950/40 border border-amber-500/20 text-amber-500 text-[10px] font-bold">
                                 {formatOfficialPrice(item)}
                              </div>
                            </div>
                            <Button size="sm" onClick={() => {
                              const newItem = {
                                name: item.name,
                                type: item.type || "Equipamento",
                                weight: item.weight ?? 1,
                                amount: 1,
                                bonus: item.bonus || 0,
                                dice: item.dice,
                                desc: item.desc,
                                equipped: false,
                              };
                              const updated = [...inventory, newItem];
                              setInventory(updated);
                              saveCharacterChanges({ inventory: updated });
                            }}
                              className="bg-[#1a1a2e] text-[#c9a84c] border border-[#c9a84c]/30 hover:bg-[#c9a84c] hover:text-black shrink-0 h-8 text-xs font-bold transition-all px-3 uppercase">
                              Comprar / Add
                            </Button>
                          </div>
                        ));
                    })()}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input placeholder="Nome do Item..." value={newItemName} onChange={e => setNewItemName(e.target.value)} className="bg-background border-border text-xs h-9 text-text-primary rounded-xl" />
                <select value={newItemType} onChange={e => setNewItemType(e.target.value)} className="bg-background border border-border rounded-lg text-xs h-9 px-2 text-text-primary outline-none focus:border-primary/50">
                  <option value="Equipamento" className="bg-surface text-text-primary">Equipamento</option>
                  <option value="Arma" className="bg-surface text-text-primary">Arma</option>
                  <option value="Armadura" className="bg-surface text-text-primary">Armadura</option>
                  <option value="Escudo" className="bg-surface text-text-primary">Escudo</option>
                  <option value="Poção" className="bg-surface text-text-primary">Poção</option>
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-500 uppercase font-bold">Peso (lbs)</span>
                  <Input type="number" value={newItemWeight} onChange={e => setNewItemWeight(Number(e.target.value))} className="bg-background border-border text-xs h-9 text-text-primary rounded-xl" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-500 uppercase font-bold">Qtd</span>
                  <Input type="number" value={newItemAmount} onChange={e => setNewItemAmount(Number(e.target.value))} className="bg-background border-border text-xs h-9 text-text-primary rounded-xl" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-500 uppercase font-bold">
                    {newItemType === "Armadura" ? "CA Base" : newItemType === "Escudo" ? "Bônus CA" : newItemType === "Arma" ? "Dado Dano" : "Valor"}
                  </span>
                  <Input type="number" value={newItemBonus} onChange={e => setNewItemBonus(Number(e.target.value))} className="bg-background border-border text-xs h-9 text-text-primary rounded-xl" />
                </div>
              </div>
              <Button
                onClick={() => {
                  if (!newItemName.trim()) return;
                  const item = { name: newItemName, type: newItemType, weight: newItemWeight, amount: newItemAmount, bonus: newItemBonus, equipped: false };
                  const updated = [...inventory, item];
                  setInventory(updated);
                  saveCharacterChanges({ inventory: updated });
                  setNewItemName(""); setNewItemWeight(0); setNewItemAmount(1);
                  setNewItemBonus(newItemType === "Armadura" ? 11 : newItemType === "Escudo" ? 2 : 8);
                }}
                className="w-full bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 text-xs font-bold"
              >
                Colocar na Mochila
              </Button>
            </div>

            {/* List items */}
            <div className="space-y-2">
              {inventory.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-surface/30 hover:border-border-strong hover:bg-surface/50 transition-all text-left">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-gray-200 truncate">{item.name}</p>
                    <p className="text-[10px] text-gray-500 uppercase font-bold">
                      {item.type} • {Number(item.weight ?? 0)} lbs • Qtd: {Number(item.amount ?? 1)}
                      {item.type === "Armadura" && item.bonus ? ` • CA Base ${item.bonus}` : ""}
                      {item.type === "Escudo" ? ` • Bônus CA +${item.bonus || 2}` : ""}
                      {item.type === "Arma" ? ` • Dano ${parseWeaponDamageSpec(item, charClass, level).label}` : ""}
                    </p>
                  </div>
                  {["Arma", "Armadura", "Escudo"].includes(item.type) && (
                    <button
                      onClick={() => {
                        const updated = inventory.map((itm, i) => {
                          if (i === idx) {
                            return { ...itm, equipped: !itm.equipped };
                          }
                          if (item.type === "Armadura" && itm.type === "Armadura" && itm.equipped) {
                            return { ...itm, equipped: false };
                          }
                          return itm;
                        });
                        setInventory(updated);
                        saveCharacterChanges({ inventory: updated });
                      }}
                      className={`px-2 py-1 rounded text-xs font-bold transition-all ${
                        item.equipped ? "bg-accent/20 border border-accent/40 text-accent" : "bg-background border border-border text-text-secondary hover:text-text-primary"
                      }`}
                    >
                      {item.equipped ? "Equipado" : "Equipar"}
                    </button>
                  )}
                  <button
                    onClick={() => {
                      const updated = inventory.filter((_, i) => i !== idx);
                      setInventory(updated);
                      saveCharacterChanges({ inventory: updated });
                    }}
                    className="p-1 rounded hover:bg-red-500/10 text-red-400 transition-colors"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ═══ ABA: GRIMÓRIO (Spells Browser) ═══ */}
        {tab === "grimorio" && (() => {
          const activeSub = character.subclass || character.stats?.subclass || "";
          const normC = normalizeString(charClass);
          const normS = normalizeString(activeSub);
          const isThirdCaster =
            (normC === "guerreiro" || normC === "ladino") &&
            (normS.includes("arcano") || normS.includes("eldritch") || normS.includes("trickster"));
          const spellAttr = isThirdCaster ? "INT" : (getSpellcastingAbility(charClass) || "CAR");
          const spellMod = calcMod(stats[spellAttr] || 10);
          const spellSaveDc = 8 + profBonus + spellMod;
          const spellAttackMod = profBonus + spellMod;
          const hasAnySlots = Object.values(spellSlots).some((s) => s && s.max > 0);

          const isSpellKnownHelper = (spell: any): boolean => {
            const knownSpells: string[] = character.spells || [];
            const spellFull = spell.name_pt || spell.name_en;
            const spellPtBase = normalizeString((spell.name_pt || "").split(" (")[0]);
            const spellFullNorm = normalizeString(spellFull);
            const spellEnNorm = normalizeString(spell.name_en || "");
            return knownSpells.some((known: string) => {
              const normKnown = normalizeString(known);
              const normKnownBase = normalizeString(String(known).split(" (")[0]);
              return (
                normKnown === spellFullNorm ||
                (spellPtBase && normKnownBase === spellPtBase) ||
                (spellEnNorm && normKnown === spellEnNorm)
              );
            });
          };

          return (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
            <div className="lg:col-span-2 space-y-4">
              {/* Barra de Atributos de Conjuração (CD e Ataque Mágico) */}
              <div className="grid grid-cols-3 gap-3 rounded-2xl p-3.5 border border-primary/20 bg-surface/50">
                <div className="text-center border-r border-white/5">
                  <span className="text-[9px] text-gray-500 uppercase font-bold tracking-widest block">Atributo</span>
                  <span className="text-lg font-heading font-black text-primary">{spellAttr} ({modStr(spellMod)})</span>
                </div>
                <div className="text-center border-r border-white/5">
                  <span className="text-[9px] text-gray-500 uppercase font-bold tracking-widest block">CD de Magia</span>
                  <span className="text-lg font-heading font-black text-purple-400">{spellSaveDc}</span>
                </div>
                <button
                  type="button"
                  onClick={() => roll(20, spellAttackMod, `Ataque Mágico (${spellAttr})`, { attr: spellMod, prof: profBonus })}
                  className="text-center rounded-xl hover:bg-purple-500/10 transition-colors cursor-pointer"
                >
                  <span className="text-[9px] text-purple-300 uppercase font-bold tracking-widest block">Rolar Ataque Mágico</span>
                  <span className="text-lg font-heading font-black text-purple-300">{modStr(spellAttackMod)}</span>
                </button>
              </div>

              {/* Filtros de Escopo + Busca + Círculo 0 a 9 */}
              <div className="flex flex-wrap gap-1.5">
                {([
                  { id: "known", label: `Minhas Magias (${(character.spells || []).length})` },
                  { id: "class", label: `Catálogo de ${charClass}` },
                  { id: "all", label: "Todas as Magias" },
                ] as const).map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setSpellBookScope(sc.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                      spellBookScope === sc.id
                        ? "bg-primary text-black border-primary"
                        : "bg-surface/40 text-gray-400 border-border hover:text-white"
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <Input
                  placeholder="Buscar magia no Grimório..."
                  value={searchSpell}
                  onChange={e => setSearchSpell(e.target.value)}
                  className="bg-background border-border text-xs flex-1 text-text-primary rounded-xl"
                />
                <select value={spellLevelFilter} onChange={e => setSpellLevelFilter(e.target.value)} className="bg-background border border-border rounded-lg text-xs px-2 text-text-primary outline-none focus:border-primary/50">
                  <option value="Todos">Todos Círculos</option>
                  <option value="0">Truque (0)</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((c) => (
                    <option key={c} value={String(c)}>{c}º Círculo</option>
                  ))}
                </select>
              </div>

              {/* Spell Slots tracker for all spellcasters (incl. Artífice, Cavaleiro Arcano, Trapaceiro Arcano) */}
              {hasAnySlots && (
                <div className="rounded-2xl p-4 border border-border bg-surface/50 space-y-3">
                  <p className="text-xs text-primary font-bold uppercase tracking-wider">Espaços de Magia</p>
                  <div className="flex flex-wrap gap-3">
                    {Array.from({ length: 9 }, (_, i) => i + 1).filter(lvl => spellSlots[lvl]?.max > 0).map(lvl => {
                      const slots = spellSlots[lvl];
                      if (!slots || slots.max === 0) return null;
                      return (
                        <div key={lvl} className="flex-1 min-w-[100px] text-center bg-black/25 p-2 rounded-xl border border-white/5">
                          <p className="text-[10px] text-gray-500 font-bold uppercase">{lvl}º Círculo</p>
                          <div className="flex items-center justify-center gap-2 mt-1">
                            <button onClick={() => {
                              const updated = { ...spellSlots, [lvl]: { ...slots, current: Math.max(0, slots.current - 1) } };
                              setSpellSlots(updated);
                              saveCharacterChanges({ stats: { [`spellSlots${lvl}`]: updated[lvl].current } });
                            }} className="w-5 h-5 rounded-full border border-white/15 text-xs text-gray-400 hover:text-white flex items-center justify-center">-</button>
                            <span className="text-sm font-bold text-white">{slots.current} / {slots.max}</span>
                            <button onClick={() => {
                              const updated = { ...spellSlots, [lvl]: { ...slots, current: Math.min(slots.max, slots.current + 1) } };
                              setSpellSlots(updated);
                              saveCharacterChanges({ stats: { [`spellSlots${lvl}`]: updated[lvl].current } });
                            }} className="w-5 h-5 rounded-full border border-white/15 text-xs text-gray-400 hover:text-white flex items-center justify-center">+</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Spells List */}
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {spellsData
                  .filter(s => {
                    const matchSearch = s.name_pt.toLowerCase().includes(searchSpell.toLowerCase()) || s.name_en.toLowerCase().includes(searchSpell.toLowerCase());
                    const matchLevel = spellLevelFilter === "Todos" || String(s.level) === spellLevelFilter;
                    if (!matchSearch || !matchLevel) return false;
                    if (spellBookScope === "known") return isSpellKnownHelper(s);
                    if (spellBookScope === "class") return spellMatchesClass(s, charClass, activeSub) || isSpellKnownHelper(s);
                    return true;
                  })
                  .slice(0, 80)
                  .map((spell, idx) => {
                    const spellFull = spell.name_pt || spell.name_en;
                    const spellPtBase = normalizeString((spell.name_pt || "").split(" (")[0]);
                    const spellFullNorm = normalizeString(spellFull);
                    const spellEnNorm = normalizeString(spell.name_en || "");
                    const isKnown = isSpellKnownHelper(spell);
                    return (
                      <div key={idx} onClick={() => setSelectedSpell(spell)} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-surface/50 hover:border-primary/30 transition-all cursor-pointer">
                        <div className="w-8 h-8 rounded-full border border-primary/30 flex items-center justify-center font-bold text-xs text-primary bg-primary/5 shrink-0">
                          {spell.level === 0 ? "T" : spell.level}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm text-gray-200 truncate">{spell.name_pt}</p>
                          <p className="text-[10px] text-gray-500 font-bold truncate">{spell.school} • {spell.range}</p>
                        </div>
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            const currentKnown: string[] = character.spells || [];
                            const name = spell.name_pt || spell.name_en;
                            const updated = isKnown
                              ? currentKnown.filter((n: string) => {
                                  const normKnown = normalizeString(n);
                                  const normKnownBase = normalizeString(String(n).split(" (")[0]);
                                  return !(
                                    normKnown === spellFullNorm ||
                                    (spellPtBase && normKnownBase === spellPtBase) ||
                                    (spellEnNorm && normKnown === spellEnNorm)
                                  );
                                })
                              : [...currentKnown, name];
                            saveCharacterChanges({ spells: updated });
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                            isKnown ? "bg-primary/20 border border-primary/30 text-primary" : "bg-white/5 border border-white/10 text-gray-400 hover:text-white"
                          }`}
                        >
                          {isKnown ? "Conhecida" : "Aprender"}
                        </button>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Spell details side-view */}
            <div className="rounded-2xl border border-border bg-surface/50 p-4 space-y-4 self-start sticky top-24">
              {selectedSpell ? (
                <div className="space-y-3">
                  <div>
                    <h4 className="font-heading text-lg font-bold text-primary">{selectedSpell.name_pt}</h4>
                    <p className="text-xs text-gray-500 italic">{selectedSpell.name_en} • Círculo {selectedSpell.level === 0 ? "Truque" : selectedSpell.level}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-400 bg-black/20 p-2.5 rounded-xl border border-white/5">
                    <p><strong>Tempo:</strong> {selectedSpell.casting_time}</p>
                    <p><strong>Alcance:</strong> {selectedSpell.range}</p>
                    <p><strong>Duração:</strong> {selectedSpell.duration}</p>
                    <p><strong>Escola:</strong> {selectedSpell.school}</p>
                  </div>
                  <div className="border-t border-white/5 pt-2 flex-1 flex flex-col">
                    <p className="text-xs text-gray-300 leading-relaxed overflow-y-auto whitespace-pre-line flex-1 mb-3">{selectedSpell.description}</p>
                    
                    {/* Dice Parser Buttons */}
                    {(() => {
                      const regex = new RegExp("\\b(\\d+d\\d+)\\b", "gi");
                      const matches = selectedSpell.description.match(regex);
                      const diceMatches = Array.from(new Set(matches || []));
                      if (diceMatches.length > 0) {
                        return (
                          <div className="flex flex-wrap gap-2 mb-3 bg-red-950/20 p-2 rounded-xl border border-red-500/20">
                            {diceMatches.map((dice: any, i: number) => (
                              <button
                                key={i}
                                onClick={() => rollDamage(dice, selectedSpell.name_pt || "Magia")}
                                className="px-3 py-1.5 bg-red-500/20 text-red-400 font-bold text-xs rounded-lg border border-red-500/30 hover:bg-red-500/40 hover:text-white transition-all flex items-center gap-1.5 shadow-[0_0_10px_rgba(239,68,68,0.1)] active:scale-95"
                              >
                                 Rolar {dice}
                              </button>
                            ))}
                          </div>
                        );
                      }
                      return null;
                    })()}

                    {/* Spell Actions with Upcasting */}
                    <div className="mt-auto flex flex-col gap-2">
                      {selectedSpell.level > 0 ? (() => {
                        const availableCircles = Array.from({ length: 9 }, (_, i) => i + 1).filter(
                          (c) => c >= selectedSpell.level && (spellSlots[c]?.current || 0) > 0
                        );
                        const lowestCircle = availableCircles[0];
                        return availableCircles.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {availableCircles.map((circle) => (
                              <button
                                key={circle}
                                onClick={() => {
                                  const slots = spellSlots[circle];
                                  const updated = { ...spellSlots, [circle]: { ...slots, current: slots.current - 1 } };
                                  setSpellSlots(updated);
                                  saveCharacterChanges({ stats: { [`spellSlots${circle}`]: updated[circle].current } });
                                  setRollLog(p => [{ label: `Conjurou ${selectedSpell.name_pt} (${circle}º Círculo)`, result: 1, modifier: 0, sides: 0, total: 1, isCrit: false, isFail: false }, ...p]);
                                }}
                                className={`flex-1 min-w-[120px] py-2 px-2 font-black text-xs rounded-xl transition-all active:scale-95 ${
                                  circle === lowestCircle
                                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-500 hover:to-indigo-500 border border-blue-400/30"
                                    : "bg-indigo-950/60 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-900/60"
                                }`}
                              >
                                Conjurar ({circle}º Círculo)
                              </button>
                            ))}
                          </div>
                        ) : (
                          <button
                            disabled
                            className="w-full py-2.5 font-black text-xs rounded-xl bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700"
                          >
                            Sem Slots de {selectedSpell.level}º+ Círculo
                          </button>
                        );
                      })() : (
                         <button
                          onClick={() => {
                            setRollLog(p => [{ label: `Conjurou Truque: ${selectedSpell.name_pt}`, result: 1, modifier: 0, sides: 0, total: 1, isCrit: false, isFail: false }, ...p]);
                          }}
                          className="w-full py-2.5 font-black text-xs rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white hover:from-purple-500 hover:to-fuchsia-500 transition-all border border-purple-400/30 shadow-[0_4px_10px_rgba(0,0,0,0.3)] active:scale-95"
                        >
                           Conjurar Truque (Livre)
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500 text-xs">
                  <Scroll className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  Selecione uma magia para ver os detalhes arcanos.
                </div>
              )}
            </div>
          </div>
          );
        })()}

        {/* ═══ ABA: DADOS ═══ */}
        {tab === "dados" && (
          <div className="max-w-xl space-y-6">
            {/* Resultado destaque */}
            {lastRoll && (
              <div className="rounded-3xl p-8 text-center border" style={{ background: "rgba(255,255,255,0.02)", borderColor: `${theme.accent}40`, boxShadow: `0 0 40px ${theme.accent}10` }}>
                <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">{lastRoll.label}</p>
                <p className={`text-7xl font-heading font-black ${lastRoll.isCrit ? "text-yellow-400" : lastRoll.isFail ? "text-red-400" : "text-primary"}`}>
                  {lastRoll.total}
                </p>
                {lastRoll.isCrit && <p className="text-yellow-400 font-bold mt-2 text-lg"> CRÍTICO!</p>}
                {lastRoll.isFail && <p className="text-red-400 font-bold mt-2 text-lg"> FALHA CRÍTICA!</p>}
                {lastRoll.modifier !== 0 && <p className="text-gray-500 text-sm mt-1">d{lastRoll.sides}: {lastRoll.result} {lastRoll.modifier >= 0 ? "+" : ""}{lastRoll.modifier} = {lastRoll.total}</p>}
              </div>
            )}

            {/* Dados */}
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-widest mb-3 font-bold">Escolha o Dado</p>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {[4, 6, 8, 10, 12, 20, 100].map(d => (
                  <button key={d} onClick={() => roll(d, 0, `d${d}`)}
                    className="aspect-square rounded-2xl flex flex-col items-center justify-center transition-all hover:scale-110 active:scale-95 border"
                    style={{
                      background: `linear-gradient(135deg, rgba(60,20,80,0.6), rgba(15,5,35,0.8))`,
                      borderColor: `${theme.accent}40`,
                    }}>
                    <span className="text-primary/60 text-base">⬡</span>
                    <span className="text-xs font-heading font-bold text-primary">d{d}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Vantagem / Desvantagem */}
            <div className="grid grid-cols-2 gap-3">
            <button onClick={rollAdvantage}
                className="h-14 rounded-2xl text-sm font-bold text-emerald-300 border border-emerald-500/30 transition-all hover:bg-emerald-500/10 hover:scale-[1.02]">
                Vantagem
              </button>
              <button onClick={rollDisadvantage}
                className="h-14 rounded-2xl text-sm font-bold text-red-300 border border-red-500/30 transition-all hover:bg-red-500/10 hover:scale-[1.02]">
                Desvantagem
              </button>
            </div>

            {/* Histórico */}
            {rollLog.length > 1 && (
              <div className="space-y-1.5 max-h-52 overflow-y-auto">
                {rollLog.slice(1).map((r, i) => (
                  <div key={i} className="flex justify-between text-sm px-3 py-2 rounded-xl border border-border bg-surface/30 text-left">
                    <span className="text-gray-500">{r.label}</span>
                    <span className={`font-heading font-bold ${r.isCrit ? "text-yellow-400" : r.isFail ? "text-red-400" : "text-gray-400"}`}>{r.total}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ═══ ABA: TALENTOS ═══ */}
        {tab === "talentos" && (() => {
          const HALF_FEAT_OPTIONS: Record<string, string[]> = {
            "Mestre de Armaduras Pesadas": ["FOR"],
            "Iniciativa Aguçada": ["DES"],
            "Durável": ["CON"],
            "Atleta": ["FOR", "DES"],
            "Mestre de Armas": ["FOR", "DES"],
            "Observador": ["INT", "SAB"],
            "Cozinheiro": ["CON", "CAR"],
            "Campeão Mágico": ["INT", "SAB", "CAR"],
            "Tocado por Fada": ["INT", "SAB", "CAR"],
            "Tocado por Sombras": ["INT", "SAB", "CAR"],
            "Telecinético": ["INT", "SAB", "CAR"],
            "Telepata": ["INT", "SAB", "CAR"],
            "Especialista": ["FOR", "DES", "CON", "INT", "SAB", "CAR"],
            "Guardião Resiliente (Resiliente)": ["FOR", "DES", "CON", "INT", "SAB", "CAR"],
          };

          const commitAddFeat = (featObj: any, bonusStat?: string) => {
            const currentFeats = Array.isArray(character.feats) ? character.feats : [];
            const record = bonusStat ? { ...featObj, bonusStat } : featObj;
            const nextFeats = [...currentFeats, record];
            const nextStats: Record<string, any> = { feats: nextFeats };

            if (bonusStat) {
              const curScore = Number(stats?.[bonusStat] || 10);
              const oldConMod = Math.floor(((stats?.CON || 10) - 10) / 2);
              const nextVal = Math.min(20, curScore + 1);
              nextStats[bonusStat] = nextVal;
              if (normalizeString(featObj.name).includes("resiliente")) {
                nextStats.resilientAttr = bonusStat;
              }
              if (bonusStat === "CON") {
                const newConMod = Math.floor((nextVal - 10) / 2);
                if (newConMod > oldConMod) {
                  const delta = (newConMod - oldConMod) * level;
                  nextStats.maxHp = maxHp + delta;
                  nextStats.currentHp = hp + delta;
                  setMaxHp(maxHp + delta);
                  setHp(hp + delta);
                }
              }
            }

            if (normalizeString(featObj.name).includes("grande saude") || normalizeString(featObj.name).includes("robusto")) {
              const toughBonus = 2 * level;
              const updatedMax = (nextStats.maxHp ?? maxHp) + toughBonus;
              const updatedCur = (nextStats.currentHp ?? hp) + toughBonus;
              nextStats.maxHp = updatedMax;
              nextStats.currentHp = updatedCur;
              setMaxHp(updatedMax);
              setHp(updatedCur);
            }

            setCharacterFeats(nextFeats);
            saveCharacterChanges({ feats: nextFeats, stats: nextStats });
            setPendingHalfFeat(null);
          };

          return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left items-start">
            
            {/* Coluna Esquerda: Talentos Ativos + ASI + Escolhas de Classe/Subclasse */}
            <div className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-heading font-bold text-primary uppercase tracking-widest text-xs flex items-center gap-2">
                  <div className="h-px w-8 bg-primary/40" /> Seus Talentos
                </h3>
                
                {!character.feats || character.feats.length === 0 ? (
                  <div className="text-center py-10 text-gray-500 text-xs border border-white/5 rounded-2xl bg-white/5">
                    <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    Nenhum talento adquirido ainda.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {character.feats.map((rawFeat: any, i: number) => {
                      const f = typeof rawFeat === "string"
                        ? (DND_FEATS.find((df) => df.name === rawFeat) || { name: rawFeat, desc: "Talento adquirido." })
                        : rawFeat;
                      return (
                        <div key={i} className="p-4 rounded-xl border border-border bg-surface/50 relative group">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h4 className="font-bold text-primary">{f.name}</h4>
                              {rawFeat?.bonusStat && (
                                <span className="text-[10px] text-emerald-400 font-bold uppercase">+1 {rawFeat.bonusStat} aplicado</span>
                              )}
                            </div>
                            <button onClick={() => {
                              const updated = character.feats.filter((_: any, idx: number) => idx !== i);
                              const nextStats: Record<string, any> = { feats: updated };
                              if (normalizeString(f.name).includes("grande saude") || normalizeString(f.name).includes("robusto")) {
                                const newMax = Math.max(1, maxHp - 2 * level);
                                const newCur = Math.min(hp, newMax);
                                nextStats.maxHp = newMax;
                                nextStats.currentHp = newCur;
                                setMaxHp(newMax);
                                setHp(newCur);
                              }
                              setCharacterFeats(updated);
                              saveCharacterChanges({ feats: updated, stats: nextStats });
                            }} className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Trash className="w-4 h-4" />
                            </button>
                          </div>
                          {f.requirement && <p className="text-[10px] text-gray-500 uppercase font-bold mb-2">Pré-req: {f.requirement}</p>}
                          <p className="text-xs text-gray-300 leading-relaxed whitespace-pre-line">{f.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <CharacterChoicesAndAsiPanel
                character={character}
                stats={stats}
                level={level}
                charClass={charClass}
                maxHp={maxHp}
                hp={hp}
                setMaxHp={setMaxHp}
                setHp={setHp}
                saveCharacterChanges={saveCharacterChanges}
              />
            </div>

            {/* Coluna Direita: Adicionar Novo Talento */}
            <div className="rounded-2xl border border-border bg-surface/50 p-5 space-y-5 sticky top-24">
              <h3 className="font-heading font-bold text-white uppercase tracking-widest text-xs">Adicionar Talento</h3>
              
              <div className="space-y-3">
                <p className="text-xs text-gray-400">Escolha um talento oficial da lista SRD / Expansão:</p>
                <select 
                  className="w-full bg-background border border-border rounded-lg text-sm p-2.5 text-text-primary outline-none focus:border-primary/50"
                  onChange={(e) => {
                    const feat = DND_FEATS.find(f => f.name === e.target.value);
                    if (feat) {
                      if (hasFeat(character, feat.name)) {
                        e.target.value = "";
                        return;
                      }
                      const statOpts = HALF_FEAT_OPTIONS[feat.name];
                      if (statOpts && statOpts.length === 1) {
                        commitAddFeat(feat, statOpts[0]);
                      } else if (statOpts && statOpts.length > 1) {
                        setPendingHalfFeat({ feat, options: statOpts, selectedStat: statOpts[0] });
                      } else {
                        commitAddFeat(feat);
                      }
                      e.target.value = "";
                    }
                  }}
                  defaultValue=""
                >
                  <option value="" disabled>-- Selecionar Talento Oficial --</option>
                  {DND_FEATS.map(f => (
                    <option key={f.name} value={f.name}>{f.name}</option>
                  ))}
                </select>

                {pendingHalfFeat && (
                  <div className="p-3.5 rounded-xl border border-primary/30 bg-primary/10 space-y-2.5">
                    <p className="text-xs font-bold text-primary">
                      {pendingHalfFeat.feat.name}: Escolha o atributo para +1
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {pendingHalfFeat.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setPendingHalfFeat({ ...pendingHalfFeat, selectedStat: opt })}
                          className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                            pendingHalfFeat.selectedStat === opt
                              ? "bg-primary text-black border-primary"
                              : "bg-black/30 text-gray-300 border-white/10"
                          }`}
                        >
                          {opt} ({stats?.[opt] || 10} → {Math.min(20, (stats?.[opt] || 10) + 1)})
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" onClick={() => setPendingHalfFeat(null)} className="text-xs text-gray-400">
                        Cancelar
                      </Button>
                      <Button size="sm" onClick={() => commitAddFeat(pendingHalfFeat.feat, pendingHalfFeat.selectedStat)} className="bg-primary text-black font-bold text-xs">
                        Confirmar Talento (+1 {pendingHalfFeat.selectedStat})
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-white/5" />
                <span className="text-[10px] text-gray-500 font-bold uppercase">Ou crie o seu</span>
                <div className="h-px flex-1 bg-white/5" />
              </div>

              <form className="space-y-3" onSubmit={(e) => {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                const name = (form.elements.namedItem('featName') as HTMLInputElement).value;
                const req = (form.elements.namedItem('featReq') as HTMLInputElement).value;
                const desc = (form.elements.namedItem('featDesc') as HTMLTextAreaElement).value;
                
                if (name && desc) {
                  commitAddFeat({ name, requirement: req, desc });
                  form.reset();
                }
              }}>
                <div>
                  <label className="text-[10px] text-gray-500 uppercase font-bold">Nome do Talento</label>
                  <input name="featName" placeholder="Ex: Atirador de Elite" className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-sm mt-1 outline-none focus:border-primary/50 text-white" required />
                </div>
                <div>
                  <label className="text-[10px] text-gray-500 uppercase font-bold">Pré-requisito (Opcional)</label>
                  <input name="featReq" placeholder="Ex: Destreza 13 ou superior" className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-sm mt-1 outline-none focus:border-primary/50 text-white" />
                </div>
                <div>
                  <label className="text-[10px] text-gray-500 uppercase font-bold">Descrição / Bônus</label>
                  <textarea name="featDesc" placeholder="Descreva os efeitos passivos e ativos..." className="w-full h-24 bg-background border border-border rounded-xl p-3 text-sm mt-1 outline-none focus:border-primary/50 text-text-primary resize-none" required />
                </div>
                <button type="submit" className="w-full py-2.5 rounded-xl font-bold text-black text-sm flex items-center justify-center gap-2 transition-transform hover:scale-[1.02] active:scale-95" style={{ background: "linear-gradient(135deg, #9c8033, #c9a84c)" }}>
                  <Sparkles className="w-4 h-4" /> Adicionar Talento Personalizado
                </button>
              </form>

            </div>
          </div>
          );
        })()}

      </div>

      {/* Level Up Modal */}
      {showLevelUpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-border bg-surface-elevated shadow-2xl">
            <div
              role="img"
              aria-label={SITE_ART.levelUpElf.alt}
              className="absolute inset-y-0 left-0 hidden w-[42%] bg-cover bg-[32%_center] md:block"
              style={{ backgroundImage: `url(${SITE_ART.levelUpElf.src})` }}
            >
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(4,18,17,.08),rgba(4,18,17,.22)_58%,#0d2d2a_100%)]" />
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0d2d2a] to-transparent" />
              <div className="absolute bottom-6 left-6 right-8">
                <span className="eyebrow">Novo capítulo</span>
                <p className="mt-2 font-heading text-lg font-black uppercase leading-tight text-white">Seu herói está mais poderoso</p>
              </div>
            </div>
            <div className="relative z-10 max-h-[90vh] overflow-y-auto p-6 md:ml-[42%] md:p-7">
              <button onClick={() => { setShowLevelUpModal(false); setLevelUpHpGained(null); setLevelUpSummary([]); setSelectedLevelUpSubclass(null); }} className="absolute top-4 right-4 z-20 rounded-lg border border-white/10 bg-black/25 p-1.5 text-gray-400 transition-colors hover:text-white">
                <X className="w-5 h-5" />
              </button>
              <div className="text-center space-y-4">
              <Sparkles className="w-10 h-10 text-primary mx-auto animate-pulse" />
              <h3 className="font-heading text-2xl font-bold text-primary">Subir de Nível</h3>
              <p className="text-sm text-gray-300">
                Nível <span className="text-primary font-bold">{character.level || 1}</span> → <span className="text-emerald-400 font-black text-lg">{(character.level || 1) + 1}</span>
              </p>

              {/* ── Subclass Selection Step ── */}
              {(() => {
                const nextLvl = (character.level || 1) + 1;
                const clsRaw = character.char_class || character.class_name || "";
                const getPortugueseClassName = (c: string): string => {
                  const norm = c.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                  if (norm === "guerreiro" || norm === "fighter") return "Guerreiro";
                  if (norm === "mago" || norm === "wizard") return "Mago";
                  if (norm === "barbaro" || norm === "barbarian") return "Bárbaro";
                  if (norm === "bardo" || norm === "bard") return "Bardo";
                  if (norm === "clerigo" || norm === "cleric") return "Clérigo";
                  if (norm === "druida" || norm === "druid") return "Druida";
                  if (norm === "feiticeiro" || norm === "sorcerer") return "Feiticeiro";
                  if (norm === "bruxo" || norm === "warlock") return "Bruxo";
                  if (norm === "monge" || norm === "monk") return "Monge";
                  if (norm === "paladino" || norm === "paladin") return "Paladino";
                  if (norm === "patrulheiro" || norm === "ranger") return "Patrulheiro";
                  if (norm === "ladino" || norm === "rogue") return "Ladino";
                  if (norm === "artifice" || norm === "artificer") return "Artífice";
                  return c;
                };
                const cls = getPortugueseClassName(clsRaw);
                const subclassLvl = getSubclassChoiceLevel(cls);
                const alreadyHasSubclass = !!(character.subclass || character.stats?.subclass);
                const needsSubclass = nextLvl >= subclassLvl && !alreadyHasSubclass;
                const SUBCLASSES_DATA = (dndExpansion as any).SUBCLASSES || {};
                const options = SUBCLASSES_DATA[cls] || [];

                if (needsSubclass && options.length > 0) {
                  return (
                    <div className="border border-amber-500/20 rounded-2xl p-4 bg-amber-950/10 space-y-3 text-left">
                      <p className="text-xs text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1.5 animate-pulse">
                        <Sword className="w-3.5 h-3.5" /> Escolha seu Arquétipo / Subclasse
                      </p>
                      <p className="text-[11px] text-gray-400">
                        No nível {subclassLvl}, seu {cls} deve escolher sua especialização. Selecione uma das opções abaixo para prosseguir com a evolução de personagem:
                      </p>
                      <div className="grid grid-cols-1 gap-2 max-h-[40vh] overflow-y-auto pr-1">
                        {options.map((sc: any, idx: number) => {
                          const isSelected = selectedLevelUpSubclass?.name === sc.name;
                          return (
                            <button
                              key={idx}
                              onClick={() => setSelectedLevelUpSubclass(sc)}
                              className={`w-full text-left rounded-xl p-3 border transition-all hover:scale-[1.01] active:scale-[0.99] ${
                                isSelected
                                  ? "border-primary bg-primary/10 shadow-lg shadow-primary/5"
                                  : "border-white/5 bg-black/30 hover:border-white/15"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  <p className={`font-bold text-sm ${isSelected ? "text-primary" : "text-gray-200"}`}>
                                    {isSelected && <span className="mr-1"></span>}
                                    {sc.name}
                                  </p>
                                  <p className="text-[10px] text-gray-500 mt-0.5 line-clamp-2">{sc.desc}</p>
                                </div>
                                {isSelected && (
                                  <div className="shrink-0 w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center">
                                    <Star className="w-3 h-3 text-primary" />
                                  </div>
                                )}
                              </div>
                              {sc.traits && sc.traits.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {sc.traits.map((t: string, ti: number) => (
                                    <span key={ti} className={`text-[9px] px-1.5 py-0.5 rounded-md border font-medium ${
                                      isSelected
                                        ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                                        : "border-white/5 bg-white/5 text-gray-500"
                                    }`}>
                                      {t}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {!selectedLevelUpSubclass && (
                        <p className="text-[10px] text-amber-400/60 italic text-center"> Selecione uma subclasse para continuar</p>
                      )}
                    </div>
                  );
                }
                return null;
              })()}

              <div className="border border-white/5 rounded-2xl p-4 bg-black/40 space-y-3 text-left">
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Dado de Vida da Classe</span>
                  <span className="font-bold text-primary">d{getHitDie()}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Bônus de Constituição</span>
                  <span className="font-bold text-rose-400">{modStr(Math.floor(((stats.CON || 10) - 10) / 2))}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Bônus de Proficiência atual</span>
                  <span className="font-bold text-primary">+{profBonus} → +{calculateProficiencyBonus((character.level || 1) + 1)}</span>
                </div>
                
                {levelUpHpGained === null ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        setRollingLevelUp(true);
                        setTimeout(() => {
                          const die = getHitDie();
                          const rollVal = Math.floor(Math.random() * die) + 1;
                          const conMod = Math.floor(((stats.CON || 10) - 10) / 2);
                          const extraHp = calculateBonusHpPerLevel({
                            ...character,
                            subclass: selectedLevelUpSubclass?.name || character.subclass || character.stats?.subclass,
                          });
                          const gained = Math.max(1, rollVal + conMod + extraHp);
                          setLevelUpHpGained(gained);
                          setRollingLevelUp(false);
                          setRollLog(p => [{ label: `Dado de Vida (Nível Up)`, result: rollVal, modifier: conMod + extraHp, sides: die, total: gained, isCrit: false, isFail: false }, ...p]);
                        }, 400);
                      }}
                      disabled={rollingLevelUp}
                      className="w-full py-2.5 px-3 rounded-xl font-bold text-black text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95"
                      style={{ background: "linear-gradient(135deg, #9c8033, #c9a84c)" }}
                    >
                      {rollingLevelUp ? "Rolando..." : `Rolar 1d${getHitDie()}`}
                    </button>
                    <button
                      onClick={() => {
                        const die = getHitDie();
                        const avgVal = Math.floor(die / 2) + 1;
                        const conMod = Math.floor(((stats.CON || 10) - 10) / 2);
                        const extraHp = calculateBonusHpPerLevel({
                          ...character,
                          subclass: selectedLevelUpSubclass?.name || character.subclass || character.stats?.subclass,
                        });
                        const gained = Math.max(1, avgVal + conMod + extraHp);
                        setLevelUpHpGained(gained);
                        setRollLog(p => [{ label: `Média Oficial de PV (Nível Up)`, result: avgVal, modifier: conMod + extraHp, sides: die, total: gained, isCrit: false, isFail: false }, ...p]);
                      }}
                      disabled={rollingLevelUp}
                      className="w-full py-2.5 px-3 rounded-xl font-bold text-emerald-300 border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95"
                    >
                      Usar Média Oficial ({Math.floor(getHitDie() / 2) + 1})
                    </button>
                  </div>
                ) : (
                  <div className="text-center space-y-2">
                    <p className="text-xs text-gray-500">HP Adicionado</p>
                    <p className="text-4xl font-heading font-black text-emerald-400">+{levelUpHpGained}</p>
                    <p className="text-xs text-gray-400">Novo HP Máximo: <span className="text-white font-bold">{maxHp + levelUpHpGained}</span></p>
                  </div>
                )}
              </div>

              {/* Summary of what changes */}
              {levelUpSummaryObj && (
                <div className="border border-emerald-500/20 rounded-2xl p-4 bg-emerald-950/10 text-left space-y-3">
                  <p className="text-xs text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Nível {levelUpSummaryObj.novoNivel} Alcançado!
                  </p>
                  
                  <div className="space-y-2 text-xs text-gray-300">
                    <p>• <strong>Pontos de Vida:</strong> <span className="text-emerald-400 font-bold">+{levelUpSummaryObj.vidaAdicionada} HP</span> (Novo HP Máx: {maxHp})</p>
                    
                    {levelUpSummaryObj.proficienciaMudou && (
                      <p>• <strong>Bônus de Proficiência:</strong> aumentou para <span className="text-emerald-400">+{levelUpSummaryObj.novaProficiencia}</span></p>
                    )}
                    
                    {levelUpSummaryObj.habilidadesClasse.length > 0 && (
                      <div>
                        <p className="font-semibold text-zinc-400">Habilidades de Classe:</p>
                        <ul className="list-disc pl-4 space-y-0.5 text-gray-400">
                          {levelUpSummaryObj.habilidadesClasse.map((h: string, i: number) => <li key={i}>{h}</li>)}
                        </ul>
                      </div>
                    )}
                    
                    {levelUpSummaryObj.habilidadesSubclasse.length > 0 && (
                      <div>
                        <p className="font-semibold text-zinc-400">Habilidades de Subclasse:</p>
                        <ul className="list-disc pl-4 space-y-0.5 text-gray-400">
                          {levelUpSummaryObj.habilidadesSubclasse.map((h: string, i: number) => <li key={i}>{h}</li>)}
                        </ul>
                      </div>
                    )}
                    
                    {levelUpSummaryObj.novosEspacosMagia.length > 0 && (
                      <div>
                        <p className="font-semibold text-zinc-400">Novos Espaços de Magia:</p>
                        <ul className="list-disc pl-4 space-y-0.5 text-gray-400">
                          {levelUpSummaryObj.novosEspacosMagia.map((s: any, i: number) => (
                            <li key={i}>{s.circulo}º Círculo: {s.anterior} → {s.novo} slots</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {levelUpSummaryObj.escolhasPendentes.length > 0 && (
                      <div className="border-t border-yellow-500/10 pt-1.5 mt-1.5">
                        <p className="font-semibold text-yellow-400"> Escolhas Pendentes:</p>
                        <ul className="list-disc pl-4 space-y-0.5 text-yellow-300/80">
                          {levelUpSummaryObj.escolhasPendentes.map((e: string, i: number) => <li key={i}>{e}</li>)}
                        </ul>
                      </div>
                    )}
                    
                    {levelUpSummaryObj.observacoes.length > 0 && (
                      <div className="border-t border-white/5 pt-1.5 mt-1.5 text-[10px] text-gray-500 italic">
                        {levelUpSummaryObj.observacoes.map((o: string, i: number) => <p key={i}>{o}</p>)}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <Button variant="ghost" onClick={() => { setShowLevelUpModal(false); setLevelUpHpGained(null); setLevelUpSummary([]); setLevelUpSummaryObj(null); setSelectedLevelUpSubclass(null); }} className="flex-1 hover:bg-white/5 border border-white/5 text-gray-400">
                  Cancelar
                </Button>
                <button
                  disabled={levelUpHpGained === null || isLevelingUp || (() => {
                    const nL = (character.level || 1) + 1;
                    const cRaw = character.char_class || character.class_name || "";
                    const getPortugueseClassName = (c: string): string => {
                      const norm = c.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                      if (norm === "guerreiro" || norm === "fighter") return "Guerreiro";
                      if (norm === "mago" || norm === "wizard") return "Mago";
                      if (norm === "barbaro" || norm === "barbarian") return "Bárbaro";
                      if (norm === "bardo" || norm === "bard") return "Bardo";
                      if (norm === "clerigo" || norm === "cleric") return "Clérigo";
                      if (norm === "druida" || norm === "druid") return "Druida";
                      if (norm === "feiticeiro" || norm === "sorcerer") return "Feiticeiro";
                      if (norm === "bruxo" || norm === "warlock") return "Bruxo";
                      if (norm === "monge" || norm === "monk") return "Monge";
                      if (norm === "paladino" || norm === "paladin") return "Paladino";
                      if (norm === "patrulheiro" || norm === "ranger") return "Patrulheiro";
                      if (norm === "ladino" || norm === "rogue") return "Ladino";
                      if (norm === "artifice" || norm === "artificer") return "Artífice";
                      return c;
                    };
                    const c = getPortugueseClassName(cRaw);
                    const sL = getSubclassChoiceLevel(c);
                    const has = !!(character.subclass || character.stats?.subclass);
                    return nL >= sL && !has && !selectedLevelUpSubclass;
                  })()}
                  onClick={async () => {
                    if (levelUpSummaryObj) {
                      setShowLevelUpModal(false);
                      setLevelUpHpGained(null);
                      setLevelUpSummaryObj(null);
                      return;
                    }
                    if (isLevelingUp) return;
                    setIsLevelingUp(true);

                    try {
                      const charClassRaw = character.char_class || character.class_name || "Guerreiro";
                      const getPortugueseClassName = (c: string): string => {
                        const norm = c.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                        if (norm === "guerreiro" || norm === "fighter") return "Guerreiro";
                        if (norm === "mago" || norm === "wizard") return "Mago";
                        if (norm === "barbaro" || norm === "barbarian") return "Bárbaro";
                        if (norm === "bardo" || norm === "bard") return "Bardo";
                        if (norm === "clerigo" || norm === "cleric") return "Clérigo";
                        if (norm === "druida" || norm === "druid") return "Druida";
                        if (norm === "feiticeiro" || norm === "sorcerer") return "Feiticeiro";
                        if (norm === "bruxo" || norm === "warlock") return "Bruxo";
                        if (norm === "monge" || norm === "monk") return "Monge";
                        if (norm === "paladino" || norm === "paladin") return "Paladino";
                        if (norm === "patrulheiro" || norm === "ranger") return "Patrulheiro";
                        if (norm === "ladino" || norm === "rogue") return "Ladino";
                        if (norm === "artifice" || norm === "artificer") return "Artífice";
                        return c;
                      };
                      const charClass = getPortugueseClassName(charClassRaw);
                      const nextLevel = (character.level || 1) + 1;
                      const addedHp = levelUpHpGained || 6;
                      const newMaxHp = maxHp + addedHp;
                      const newHp = Math.min(hp + addedHp, newMaxHp);
                      const nextHitDice = hitDice + 1;
                      setHitDice(nextHitDice);
                      setMaxHitDice(nextLevel);
                      const newProfBonus = calculateProficiencyBonus(nextLevel);
                      const oldProfBonus = calculateProficiencyBonus(character.level || 1);

                      // Build LevelUpSummary object
                      const summaryObj = {
                        nivelAnterior: character.level || 1,
                        novoNivel: nextLevel,
                        vidaAdicionada: addedHp,
                        proficienciaMudou: newProfBonus > oldProfBonus,
                        novaProficiencia: newProfBonus,
                        habilidadesClasse: [] as string[],
                        habilidadesSubclasse: [] as string[],
                        novosEspacosMagia: [] as { circulo: number; anterior: number; novo: number }[],
                        observacoes: [] as string[],
                        escolhasPendentes: [] as string[]
                      };

                      const unlockedClassFeatures = getClassFeaturesAtLevel(charClass, nextLevel);
                      const classFeatures = unlockedClassFeatures.map(feature => feature.name);
                      if (classFeatures.length > 0) {
                        summaryObj.habilidadesClasse.push(...classFeatures);
                      }

                      // Subclass Features
                      if (getSubclassFeatureLevels(charClass).includes(nextLevel)) {
                        const subName = character.subclass || character.stats?.subclass;
                        if (subName) {
                          summaryObj.habilidadesSubclasse.push(`Nova característica de ${subName}`);
                        } else {
                          summaryObj.habilidadesSubclasse.push("Escolha de subclasse disponível neste nível");
                        }
                      }

                      // Spell Slots
                      const currentSubclass = character.subclass || character.stats?.subclass;
                      const nextSubclass = selectedLevelUpSubclass?.name || currentSubclass;
                      const newSlots = getSpellSlotsByLevel(nextLevel, charClass, nextSubclass);
                      const oldSlots = getSpellSlotsByLevel(character.level || 1, charClass, currentSubclass);
                      Array.from({ length: 9 }, (_, i) => i + 1).forEach(lvl => {
                        if (newSlots[lvl] > (oldSlots[lvl] || 0)) {
                          summaryObj.novosEspacosMagia.push({
                            circulo: lvl,
                            anterior: oldSlots[lvl] || 0,
                            novo: newSlots[lvl]
                          });
                        }
                      });

                      // Choices Pendentes
                      const isAsiLevel = [4, 8, 12, 16, 19].includes(nextLevel) || 
                                         (charClass === "Guerreiro" && [6, 14].includes(nextLevel)) || 
                                         (charClass === "Ladino" && nextLevel === 10);
                      if (isAsiLevel) {
                        summaryObj.escolhasPendentes.push("Melhoria de Atributo ou Escolha de Talento na aba 'Talentos'");
                      }
                      const subclassLvlCheck = getSubclassChoiceLevel(charClass);
                      if (nextLevel === subclassLvlCheck && !selectedLevelUpSubclass && !(character.subclass || character.stats?.subclass)) {
                        summaryObj.escolhasPendentes.push("Escolher um Arquétipo / Subclasse");
                      }
                      if (selectedLevelUpSubclass) {
                        summaryObj.habilidadesSubclasse.push(`Arquétipo Selecionado: ${selectedLevelUpSubclass.name}`);
                      }

                      // Observações
                      if (charClass === "Mago") {
                        summaryObj.observacoes.push(`Adicione +${nextLevel >= 9 ? 2 : 1} novas magias ao Grimório.`);
                      }
                      summaryObj.observacoes.push("Lembre-se de descansar para recuperar seus recursos!");

                      // Stats to save
                      const bonusStats: any = { maxHp: newMaxHp, currentHp: newHp, hitDice: nextHitDice };
                      if (charClass === "Guerreiro" && nextLevel === 2) {
                        bonusStats.actionSurgeUses = 1;
                      } else if (charClass === "Guerreiro" && nextLevel === 17) {
                        bonusStats.actionSurgeUses = 2;
                      }
                      if (charClass === "Guerreiro" && (nextLevel === 7 || nextLevel === 15)) {
                        const targetSup = nextLevel >= 15 ? 6 : 5;
                        bonusStats.superiorityDice = targetSup;
                        setSuperiorityDice(targetSup);
                        setMaxSuperiorityDice(targetSup);
                      }
                      if (charClass === "Bárbaro") {
                        const nextRages = nextLevel >= 20 ? 99 : nextLevel >= 17 ? 6 : nextLevel >= 12 ? 5 : nextLevel >= 6 ? 4 : nextLevel >= 3 ? 3 : 2;
                        bonusStats.rageSlots = nextRages;
                        setRageSlots(nextRages);
                        setMaxRageSlots(nextRages);
                      }
                      if (charClass === "Monge" && nextLevel >= 2) {
                        bonusStats.kiPoints = nextLevel;
                        setKiPoints(nextLevel);
                        setMaxKiPoints(nextLevel);
                      }
                      if (charClass === "Feiticeiro" && nextLevel >= 2) {
                        bonusStats.sorceryPoints = nextLevel;
                        setSorceryPoints(nextLevel);
                        setMaxSorceryPoints(nextLevel);
                      }

                      // Update spell slots
                      const updatedSlotState = Object.fromEntries(
                        Array.from({ length: 9 }, (_, i) => {
                          const circle = i + 1;
                          return [circle, { current: newSlots[circle], max: newSlots[circle] }];
                        })
                      );
                      setSpellSlots(updatedSlotState);
                      Array.from({ length: 9 }, (_, i) => i + 1).forEach(circle => {
                        bonusStats[`spellSlots${circle}`] = newSlots[circle];
                      });

                      const subclassToSave = selectedLevelUpSubclass?.name || character.subclass || character.stats?.subclass || "";
                      if (selectedLevelUpSubclass) {
                        bonusStats.subclass = subclassToSave;
                      }

                      const storedRaceName = character.stats?.raceName || String(character.race || "").split(" (")[0];
                      const storedSubraceName = character.stats?.subraceName || String(character.race || "").match(/\((.*)\)/)?.[1] || "";
                      const racialSpells = getFixedRacialSpells(
                        storedRaceName,
                        character.stats?.racialSubraceId,
                        storedSubraceName,
                        nextLevel
                      );
                      const updatedSpells = Array.from(new Set([...(character.spells || []), ...racialSpells]));
                      const existingFeatures = Array.isArray(character.features) ? character.features : [];
                      const newFeatureRecords = unlockedClassFeatures
                        .filter(feature => !feature.subclass)
                        .map(feature => ({
                          id: `class_level_${nextLevel}_${normalizeString(feature.name).replace(/\s+/g, "_")}`,
                          name: feature.name,
                          desc: feature.description || `Característica de ${charClass} obtida no nível ${nextLevel}.`,
                          level: nextLevel,
                          source: "class",
                        }));
                      const updatedFeatures = [...existingFeatures];
                      for (const feature of newFeatureRecords) {
                        if (!updatedFeatures.some((existing: any) => existing?.id === feature.id || existing?.name === feature.name)) {
                          updatedFeatures.push(feature);
                        }
                      }
                      const unlockedRacialSpells = racialSpells.filter(spell => !(character.spells || []).includes(spell));
                      if (unlockedRacialSpells.length > 0) {
                        summaryObj.observacoes.push(`Magia racial liberada: ${unlockedRacialSpells.join(", ")}.`);
                      }

                      await saveCharacterChanges({
                        level: nextLevel,
                        subclass: subclassToSave || undefined,
                        stats: bonusStats,
                        spells: updatedSpells,
                        features: updatedFeatures
                      });
                      setHp(newHp);
                      setMaxHp(newMaxHp);
                      setLevelUpSummaryObj(summaryObj);
                    } catch (err) {
                      console.error("Erro no processo de Level Up:", err);
                    } finally {
                      setIsLevelingUp(false);
                    }
                  }}
                  className="flex-1 py-2 rounded-xl font-bold text-black text-sm disabled:opacity-40 transition-opacity"
                  style={{ background: levelUpSummaryObj ? "linear-gradient(135deg, #6b7280, #4b5563)" : "linear-gradient(135deg, #10b981, #059669)" }}
                >
                  {levelUpSummaryObj ? "Fechar" : isLevelingUp ? "Salvando..." : "Confirmar"}
                </button>
              </div>
            </div>
          </div>
          </div>
        </div>
      )}

      {/* Portrait Customization Modal */}
      {showPortraitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-3xl border border-border p-6 shadow-2xl bg-surface-elevated max-h-[90vh] overflow-y-auto text-left">
            <button onClick={() => { setShowPortraitModal(false); setCustomImageUrl(""); }} className="absolute top-4 right-4 text-gray-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <div className="space-y-4 max-h-[80vh] overflow-y-auto pr-1">
              <h3 className="font-heading text-xl font-bold text-primary">Personalizar Retrato</h3>
              <p className="text-xs text-gray-400">Escolha os detalhes visuais do seu herói para gerar sua arte por IA, faça o upload de uma foto ou insira um link direto.</p>

              {/* Opção Nova: GERAR IMAGEM POR IA */}
              <div className="space-y-3 border-t border-white/5 pt-3">
                <span className="text-[10px] text-gray-500 uppercase font-bold text-[#c9a84c]">Descreva o Visual para Gerar por IA</span>
                <div className="bg-black/20 rounded-2xl p-3 border border-primary/20 space-y-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => generateAiImage(false)}
                      disabled={generatingAiImage}
                      className="flex-1 h-9 rounded-lg bg-purple-600 hover:bg-purple-700 text-xs font-bold text-white transition-transform hover:scale-105 active:scale-100 flex items-center justify-center gap-1"
                    >
                       {generatingAiImage ? "Conjurando..." : "Gerar Retrato"}
                    </button>
                    <button
                      onClick={() => generateAiImage(true)}
                      disabled={generatingAiImage}
                      className="flex-1 h-9 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-bold text-white transition-transform hover:scale-105 active:scale-100 flex items-center justify-center gap-1"
                    >
                       {generatingAiImage ? "Conjurando..." : "Gerar Corpo Inteiro"}
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {[
                      { label: "Cabelo", value: aiHair, setter: setAiHair, placeholder: "Ex: Longo, negro e ondulado" },
                      { label: "Olhos", value: aiEyes, setter: setAiEyes, placeholder: "Ex: Verdes brilhantes, amendoados" },
                      { label: "Pele", value: aiSkin, setter: setAiSkin, placeholder: "Ex: Pálida com sardas" },
                      { label: "Corpo", value: aiBody, setter: setAiBody, placeholder: "Ex: Atlético, 1.80m" },
                      { label: "Cicatrizes", value: aiScars, setter: setAiScars, placeholder: "Ex: Cicatriz no olho esquerdo" },
                      { label: "Tatuagens", value: aiTattoos, setter: setAiTattoos, placeholder: "Ex: Runas élficas no braço direito" },
                      { label: "Roupa", value: aiClothing, setter: setAiClothing, placeholder: "Ex: Manto negro com capuz" },
                      { label: "Cores Principais", value: aiColors, setter: setAiColors, placeholder: "Ex: Preto, dourado e carmesim" },
                      { label: "Símbolos", value: aiSymbols, setter: setAiSymbols, placeholder: "Ex: Uma lua crescente prateada" },
                    ].map((field, index) => (
                      <div key={index} className="space-y-1">
                        <span className="text-[10px] text-gray-400 uppercase font-bold">{field.label}</span>
                        <Input
                          placeholder={field.placeholder}
                          value={field.value}
                          onChange={e => field.setter(e.target.value)}
                          className="bg-black/40 border-white/5 text-xs h-8 text-white focus:border-primary/40"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Opção 1: Upload de Arquivo */}
              <div className="space-y-2 border-t border-white/5 pt-3">
                <span className="text-[10px] text-gray-500 uppercase font-bold text-[#c9a84c]">Enviar foto do computador ou celular</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      try {
                        const fileExt = file.name.split('.').pop();
                        const fileName = `${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
                        const { data: auth } = await supabase.auth.getUser();
                        const filePath = `${auth?.user?.id || 'guest'}/${fileName}`;
                        
                        const { error: uploadError } = await supabase.storage
                          .from('character-images')
                          .upload(filePath, file);

                        if (uploadError) throw uploadError;

                        const { data } = supabase.storage
                          .from('character-images')
                          .getPublicUrl(filePath);

                        await saveCharacterChanges({ image_url: data.publicUrl });
                        setShowPortraitModal(false);
                      } catch (err: any) {
                        alert("Erro ao enviar imagem: " + err.message);
                      }
                    }
                  }}
                  className="w-full text-xs text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
                />
              </div>

              {/* Opção 2: URL Direta */}
              <div className="space-y-2 border-t border-white/5 pt-3">
                <span className="text-[10px] text-gray-500 uppercase font-bold text-[#c9a84c]">Ou insira uma URL de imagem</span>
                <div className="flex gap-2">
                  <Input 
                    placeholder="https://exemplo.com/foto.jpg" 
                    value={customImageUrl} 
                    onChange={e => setCustomImageUrl(e.target.value)} 
                    className="bg-black/20 border-white/10 text-xs h-9 text-white placeholder-gray-600 focus:border-primary/50" 
                  />
                  <Button
                    onClick={() => {
                      if (customImageUrl.trim()) {
                        saveCharacterChanges({ image_url: customImageUrl.trim() });
                        setCustomImageUrl("");
                        setShowPortraitModal(false);
                      }
                    }}
                    className="text-black text-xs font-bold px-3 h-9 shrink-0 rounded-lg hover:opacity-90"
                    style={{ background: "linear-gradient(135deg, #9c8033, #c9a84c)" }}
                  >
                    Salvar
                  </Button>
                </div>
              </div>

              {/* Opção 3: Sugestões Premium CODEX */}
              <div className="space-y-2 border-t border-white/5 pt-3">
                <span className="text-[10px] text-gray-500 uppercase font-bold text-[#c9a84c]">Modelos do Códice D20</span>
                <div className="grid grid-cols-4 gap-2">
                  {PRESET_PORTRAITS.map((preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        saveCharacterChanges({ image_url: preset.url });
                        setShowPortraitModal(false);
                      }}
                      className="aspect-square rounded-xl overflow-hidden border border-white/10 hover:border-primary transition-all relative group"
                    >
                      <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-[8px] font-bold text-white text-center px-1">{preset.name}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>


              <div className="flex gap-2 border-t border-white/5 pt-3">
                <Button 
                  onClick={() => {
                    saveCharacterChanges({ image_url: null });
                    setShowPortraitModal(false);
                  }}
                  variant="ghost" 
                  className="w-full hover:bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-bold"
                >
                  Remover Foto (Voltar Padrão)
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Barra inferior de dados ── */}
      <div className="fixed bottom-0 left-0 right-0 z-40 backdrop-blur-xl border-t border-white/5 px-4 py-2"
        style={{ background: "rgba(7,7,10,0.9)" }}>
        <div className="container mx-auto flex items-center gap-3 overflow-x-auto">
          <span className="text-xs text-gray-600 shrink-0 font-heading">Rolar:</span>
          {[4, 6, 8, 10, 12, 20].map(d => (
            <button key={d} onClick={() => roll(d, 0, `d${d}`)}
              className="shrink-0 px-3 py-1 rounded-full text-xs font-bold font-heading transition-all hover:scale-110 active:scale-95 border"
              style={{ borderColor: `${theme.accent}50`, color: theme.accent, background: `${theme.accent}10` }}>
              d{d}
            </button>
          ))}
          {lastRoll && (
            <div className="ml-auto text-right shrink-0">
              <span className={`font-heading font-black text-sm ${lastRoll.isCrit ? "text-yellow-400" : lastRoll.isFail ? "text-red-400" : "text-primary"}`}>
                {lastRoll.isCrit ? "CRÍTICO! " : lastRoll.isFail ? "FALHA CRÍTICA! " : ""}{lastRoll.label}: {lastRoll.total}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ── CENTRAL PREMIUM DICE ROLL OVERLAY ── */}
      {activeRoll && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[100] animate-in fade-in duration-200">
          <div className="relative bg-gradient-to-br from-[#120720] to-[#080310] border-2 rounded-3xl p-8 max-w-sm w-full mx-4 text-center shadow-[0_0_50px_rgba(156,128,51,0.25)] animate-in scale-in duration-300"
            style={{ borderColor: activeRoll.isCrit ? "#eab308" : activeRoll.isFail ? "#ef4444" : "#9c8033" }}>
            
            <button onClick={() => setActiveRoll(null)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors cursor-pointer p-1">
              <X className="w-5 h-5" />
            </button>

            <span className="text-[10px] uppercase tracking-widest text-[#8a8a93] font-heading font-black block mb-1">
              {activeRoll.label}
            </span>

            {/* Glowing Die Container */}
            <div className="relative w-28 h-28 mx-auto my-4 flex items-center justify-center">
              {/* Spinning/pulsing aura */}
              <div className={`absolute inset-0 rounded-full blur-xl opacity-40 animate-pulse ${
                activeRoll.isCrit ? "bg-yellow-500" : activeRoll.isFail ? "bg-red-500" : "bg-primary"
              }`} />
              
              {/* Die shape */}
              <div className={`relative w-20 h-20 rounded-2xl flex items-center justify-center font-heading font-black text-4xl border-2 shadow-2xl ${
                activeRoll.isCrit ? "bg-yellow-950/40 border-yellow-500 text-yellow-400 animate-bounce" :
                activeRoll.isFail ? "bg-red-950/40 border-red-500 text-red-500" :
                "bg-black/60 border-primary/40 text-primary"
              }`}>
                {activeRoll.result}
              </div>
            </div>

            {/* Total score block */}
            <div className="space-y-1">
              <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider block">Resultado Total</span>
              <h3 className={`text-6xl font-heading font-black tracking-tight ${
                activeRoll.isCrit ? "text-yellow-400" :
                activeRoll.isFail ? "text-red-500" :
                "text-white"
              }`}>
                {activeRoll.total}
              </h3>
            </div>

            {/* Crit/Fail messages */}
            {activeRoll.isCrit && (
              <p className="text-yellow-400 font-bold text-sm tracking-wider uppercase mt-3 animate-pulse"> ACERTO CRÍTICO! </p>
            )}
            {activeRoll.isFail && (
              <p className="text-red-500 font-bold text-sm tracking-wider uppercase mt-3"> FALHA CRÍTICA! </p>
            )}

            {/* Sum breakdown formula details */}
            <div className="mt-6 pt-4 border-t border-white/5 space-y-1 text-xs">
              {activeRoll.sides > 0 ? (
                <>
                  <div className="flex justify-between text-zinc-500">
                    <span>Dado (d{activeRoll.sides})</span>
                    <span className="font-mono text-white font-bold">{activeRoll.result}</span>
                  </div>
                  {activeRoll.breakdown ? (
                    <>
                      {activeRoll.breakdown.attr !== undefined && (
                        <div className="flex justify-between text-zinc-500">
                          <span>Modificador de Atributo</span>
                          <span className="font-mono text-white font-bold">{formatModifier(activeRoll.breakdown.attr)}</span>
                        </div>
                      )}
                      {activeRoll.breakdown.prof !== undefined && activeRoll.breakdown.prof > 0 && (
                        <div className="flex justify-between text-zinc-500">
                          <span>Bônus de Proficiência</span>
                          <span className="font-mono text-white font-bold">+{activeRoll.breakdown.prof}</span>
                        </div>
                      )}
                      {activeRoll.breakdown.expertise !== undefined && activeRoll.breakdown.expertise > 0 && (
                        <div className="flex justify-between text-zinc-500">
                          <span>Expertise (Especialização)</span>
                          <span className="font-mono text-white font-bold">+{activeRoll.breakdown.expertise}</span>
                        </div>
                      )}
                      {activeRoll.breakdown.extra !== undefined && activeRoll.breakdown.extra !== 0 && (
                        <div className="flex justify-between text-zinc-500">
                          <span>Bônus Extra</span>
                          <span className="font-mono text-white font-bold">{formatModifier(activeRoll.breakdown.extra)}</span>
                        </div>
                      )}
                    </>
                  ) : (
                    activeRoll.modifier !== 0 && (
                      <div className="flex justify-between text-zinc-500">
                        <span>Ajustes / Modificador</span>
                        <span className="font-mono text-white font-bold">{formatModifier(activeRoll.modifier)}</span>
                      </div>
                    )
                  )}
                  <div className="flex justify-between text-[#c9a84c] border-t border-white/5 pt-2 font-bold uppercase tracking-wider">
                    <span>Soma das Regras</span>
                    <span>{activeRoll.total}</span>
                  </div>
                </>
              ) : (
                <div className="text-center py-1.5 bg-black/30 border border-white/5 rounded-xl text-[11px] text-gray-300 font-medium">
                   Dano fixo D&D 5e: <strong className="text-primary">{activeRoll.total}</strong>
                </div>
              )}
            </div>

            <Button onClick={() => setActiveRoll(null)}
              className="w-full mt-6 bg-[#9c8033]/20 border border-[#9c8033]/40 text-[#c9a84c] hover:bg-[#9c8033]/30 font-bold text-xs rounded-2xl py-5">
              Continuar Jornada
            </Button>
          </div>
        </div>
      )}

      {/* Short Rest Hit Dice Modal */}
      {showShortRestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-3xl border border-emerald-500/30 p-6 shadow-2xl bg-surface-elevated space-y-4 text-left">
            <button onClick={() => setShowShortRestModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <div>
              <h3 className="font-heading text-xl font-bold text-emerald-400">Descanso Curto — Dados de Vida</h3>
              <p className="text-xs text-gray-400 mt-1">
                Recursos de descanso curto foram restaurados. Você pode gastar Dados de Vida disponíveis para recuperar PV.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl border border-white/5 bg-black/30 text-center">
              <div>
                <span className="text-[10px] text-gray-500 uppercase font-bold block">Pontos de Vida</span>
                <span className="text-xl font-heading font-black text-emerald-400">{hp} / {maxHp}</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 uppercase font-bold block">Dados de Vida (d{getHitDie()})</span>
                <span className="text-xl font-heading font-black text-primary">{hitDice} / {maxHitDice}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                disabled={hitDice <= 0 || hp >= maxHp}
                onClick={() => {
                  const die = getHitDie();
                  const rollVal = Math.floor(Math.random() * die) + 1;
                  const conMod = calcMod(stats.CON || 10);
                  const minHeal = hasFeat(character, ["Durável", "Durable"]) ? Math.max(2, conMod * 2) : 1;
                  const healed = Math.max(minHeal, rollVal + conMod);
                  const nextHp = Math.min(maxHp, hp + healed);
                  const nextHd = Math.max(0, hitDice - 1);
                  setHp(nextHp);
                  setHitDice(nextHd);
                  saveCharacterChanges({ stats: { currentHp: nextHp, hitDice: nextHd } });
                  setRollLog(p => [{ label: `Dado de Vida (Descanso Curto)`, result: rollVal, modifier: conMod, sides: die, total: healed, isCrit: false, isFail: false }, ...p]);
                }}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
              >
                Gastar 1d{getHitDie()} {modStr(calcMod(stats.CON || 10))}
              </Button>
              <Button variant="ghost" onClick={() => setShowShortRestModal(false)} className="border border-white/10 text-xs text-gray-300">
                Concluir
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Chatbot LLM */}
      {character && (
        <DndChatbot characterContext={
          `Nome: ${character.name}\nRaça: ${character.race}\nClasse: ${character.char_class || character.class_name}${character.subclass ? ` (${character.subclass})` : ""}\nNível: ${character.level} | PV: ${hp}/${maxHp} | CA: ${getArmorClass()}\n` +
          `Força: ${stats.FOR ?? 10}, Destreza: ${stats.DES ?? 10}, Constituição: ${stats.CON ?? 10}, ` +
          `Inteligência: ${stats.INT ?? 10}, Sabedoria: ${stats.SAB ?? 10}, Carisma: ${stats.CAR ?? 10}\n` +
          `Perícias: ${(character.skills || []).join(", ")}\nMagias: ${(character.spells || []).join(", ")}\n` +
          `O chatbot deve responder de forma sucinta e usando essa ficha como contexto se o jogador perguntar algo sobre si mesmo.`
        } />
      )}
    </div>
  );
}
