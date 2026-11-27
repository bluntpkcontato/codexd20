"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ChevronRight, ChevronLeft, Check, Info, BookOpen, Star, Sword, Scroll, Shield, Wand2, User, Camera, X, Quote, Wrench, Globe, Backpack, Ship, Swords, Dices, Volume2, VolumeX, Search, Upload, Images, Link2, RotateCcw } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getApiAuthHeaders, supabase } from "@/lib/supabase";
import { getRacePresetImage, PRESET_PORTRAITS, getClassPresetImage } from "@/utils/racePresets";
import { validatePointBuy, hasSpellbook, getSubclassChoiceLevel, normalizeString, DND_FIGHTING_STYLES, DND_FEATS, getFixedRacialSpells, getSubraceBonusSummary, spellMatchesClass, getRacialSkillRules, calculateBonusHpPerLevel } from "@/utils/dndMath";
import { normalizeCharacterPayload } from "@/lib/rules/characterBuilder";
import { getRaceLore, getRacePresentation, RACE_DETAILS_ENRICHMENT } from "@/data/lore/races";
import { getClassLore, getClassPresentation } from "@/data/lore/classes";


// Import processed D&D datasets
import classesData from "@/data/classes_pt.json";
import spellsData from "@/data/spells_pt.json";
import dndExpansion from "@/data/dnd_expansion.json";
import { getMordenkainenSubraces, mergeRaceAndLineageTraits } from "@/data/mordenkainen";
import { BACKGROUNDS, Background } from "@/data/backgrounds";
import { getBackgroundEquipIcon } from "@/components/EquipmentIcons";
import NextImage from "next/image";
import { getFeatureDetail, RacialFeatureDetail, hasUsefulFeatureDetails } from "@/data/racialFeatures";
import { getClassStarterKit } from "@/lib/rules/startingEquipment";
import { calculateArmorClass, calculateRaceSpeed, calculateInitiative } from "@/lib/rules/combat";
import { CLASS_SAVING_THROWS } from "@/lib/rules/savingThrows";
import RaceFeatureCard from "@/components/character/RaceFeatureCard";
import RaceFeatureDetailsModal from "@/components/character/RaceFeatureDetailsModal";
import { getClassFeatures, getClassFeatureDetail } from "@/data/classFeatures";

const getRaceClassImage = (raceName: string, className?: string): string => {
  // Future-ready combination system
  // If we ever generate race+class specific art, e.g. /race_class_elfo_mago.png, it can be mapped here.
  return getRacePresetImage(raceName);
};

const SUBRACES = getMordenkainenSubraces(dndExpansion.SUBRACES as any);

const SUBCLASSES = dndExpansion.SUBCLASSES as any;

const ALL_SKILLS = [
  { name: "Acrobacia", attr: "DES" },
  { name: "Adestrar Animais", attr: "SAB" },
  { name: "Arcanismo", attr: "INT" },
  { name: "Atletismo", attr: "FOR" },
  { name: "Atuação", attr: "CAR" },
  { name: "Enganação", attr: "CAR" },
  { name: "Furtividade", attr: "DES" },
  { name: "História", attr: "INT" },
  { name: "Intimidação", attr: "CAR" },
  { name: "Intuição", attr: "SAB" },
  { name: "Investigação", attr: "INT" },
  { name: "Medicina", attr: "SAB" },
  { name: "Natureza", attr: "INT" },
  { name: "Percepção", attr: "SAB" },
  { name: "Persuasão", attr: "CAR" },
  { name: "Prestidigitação", attr: "DES" },
  { name: "Religião", attr: "INT" },
  { name: "Sobrevivência", attr: "SAB" }
];

const RACES = dndExpansion.RACES;

const ALIGNMENTS = [
  "Ordeiro e Bom", "Neutro e Bom", "Caótico e Bom",
  "Ordeiro e Neutro", "Neutro Puro", "Caótico e Neutro",
  "Ordeiro e Mau", "Neutro e Mau", "Caótico e Mau"
];

const POINT_BUY_COSTS: Record<number, number> = {
  8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9
};

const STEPS = [
  { id: "race", label: "Raça", icon: <User className="w-4 h-4" /> },
  { id: "class", label: "Classe", icon: <Sword className="w-4 h-4" /> },
  { id: "background", label: "Antecedente", icon: <Scroll className="w-4 h-4" /> },
  { id: "stats", label: "Atributos", icon: <Shield className="w-4 h-4" /> },
  { id: "skills", label: "Perícias", icon: <Star className="w-4 h-4" /> },
  { id: "spells", label: "Magias", icon: <Wand2 className="w-4 h-4" /> },
  { id: "identity", label: "Identidade", icon: <BookOpen className="w-4 h-4" /> },
  { id: "review", label: "Consagração", icon: <Check className="w-4 h-4" /> }
];

type AiGender = "masculino" | "feminino" | "neutro";
type PortraitSource = "ai" | "upload" | "gallery";
type PortraitFraming = "portrait" | "full-body";
type FlexibleAsiMode = "two-one" | "three-ones";

const GENDER_PROMPT_MAP: Record<AiGender, string> = {
  masculino: "male",
  feminino: "female",
  neutro: "androgynous, gender-neutral presentation"
};

export default function CharacterWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  
  // Dynamic Data States
  const [classes, setClasses] = useState<any[]>(classesData);
  const [selectedRace, setSelectedRace] = useState<any>(RACES[0]);
  const [raceQuery, setRaceQuery] = useState("");
  const [selectedSubrace, setSelectedSubrace] = useState<any>(null);
  const [activeRacialFeature, setActiveRacialFeature] = useState<RacialFeatureDetail | null>(null);
  
  const [selectedClass, setSelectedClass] = useState<any>(classesData[0] || null);
  const [selectedSubclass, setSelectedSubclass] = useState<any>(null);
  const [selectedBackground, setSelectedBackground] = useState<any>(BACKGROUNDS[0]);
  const [selectedFightingStyle, setSelectedFightingStyle] = useState<string>("");
  const filteredRaces = RACES.filter((race) =>
    normalizeString(`${race.name} ${race.desc || ""}`).includes(normalizeString(raceQuery))
  );

  // Filter spells and check racial magic choices dynamically
  const isSpellcaster = Boolean(selectedClass && hasSpellbook(selectedClass.name, selectedSubclass?.name, 1));
  const hasRacialCantripChoice = Boolean(
    selectedSubrace?.id === "alto_elfo" ||
    selectedSubrace?.id === "elfo_alto" ||
    selectedSubrace?.name?.toLowerCase().includes("alto elfo") ||
    selectedSubrace?.traits?.some((t: any) => typeof t === "string" ? t.toLowerCase().includes("truque de mago") : t.name?.toLowerCase().includes("truque de mago"))
  );

  const availableCantrips = isSpellcaster 
    ? spellsData.filter(s => s.level === 0 && (
        spellMatchesClass(s, selectedClass.name, selectedSubclass?.name) ||
        (hasRacialCantripChoice && s.classes.includes("Mago"))
      ))
    : (hasRacialCantripChoice ? spellsData.filter(s => s.level === 0 && s.classes.includes("Mago")) : []);
  const availableSpells = isSpellcaster
    ? spellsData.filter(s => s.level === 1 && spellMatchesClass(s, selectedClass.name, selectedSubclass?.name))
    : [];

  const wizardSteps = STEPS.filter(s => s.id !== "spells" || isSpellcaster || hasRacialCantripChoice);
  const getStepIndex = (id: string) => {
    return wizardSteps.findIndex(s => s.id === id);
  };

  const progress = (step / (wizardSteps.length - 1)) * 100;

  // Tab navigation states for details panels
  const [activeRaceTab, setActiveRaceTab] = useState<"lore" | "mechanics">("lore");
  const [activeClassTab, setActiveClassTab] = useState<"lore" | "mechanics">("lore");

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, type: "race" | "class") => {
    const isRace = type === "race";
    const currentTab = isRace ? activeRaceTab : activeClassTab;
    const setTab = isRace ? setActiveRaceTab : setActiveClassTab;
    const tabIds = isRace ? ["race-tab-lore", "race-tab-mechanics"] : ["class-tab-lore", "class-tab-mechanics"];

    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const nextTab = currentTab === "lore" ? "mechanics" : "lore";
      setTab(nextTab);
      
      const nextId = nextTab === "lore" ? tabIds[0] : tabIds[1];
      setTimeout(() => {
        const el = document.getElementById(nextId);
        if (el) el.focus();
      }, 0);
    }
  };

  
  // Point Buy stats
  const [baseStats, setBaseStats] = useState<Record<string, number>>({
    FOR: 8, DES: 8, CON: 8, INT: 8, SAB: 8, CAR: 8
  });
  const [flexibleAttributeSelections, setFlexibleAttributeSelections] = useState<string[]>([]);
  const [flexibleAsiMode, setFlexibleAsiMode] = useState<FlexibleAsiMode>("two-one");
  const spellSelection = (() => {
    const className = selectedClass?.name || "";
    const cantripsByClass: Record<string, number> = {
      Bardo: 2, "Clérigo": 3, Druida: 2, Feiticeiro: 4, Bruxo: 2, Mago: 3, "Artífice": 2,
    };
    const ability = (className === "Mago" || className === "Artífice") ? "INT" : ["Clérigo", "Druida"].includes(className) ? "SAB" : "CAR";
    const asiSource = selectedSubrace || selectedRace;
    const fixedAbilityBonus = Number(asiSource?.bonus?.[ability] || 0);
    const flexibleBonuses = asiSource?.choice?.allowsThreeScores && flexibleAsiMode === "three-ones"
      ? [1, 1, 1]
      : (asiSource?.choice?.bonuses || Array(asiSource?.choice?.count || 0).fill(asiSource?.choice?.bonus || 1));
    const flexibleAbilityIndex = flexibleAttributeSelections.indexOf(ability);
    const flexibleAbilityBonus = flexibleAbilityIndex >= 0 ? Number(flexibleBonuses[flexibleAbilityIndex] || 0) : 0;
    const finalAbilityScore = (baseStats[ability] || 10) + fixedAbilityBonus + flexibleAbilityBonus;
    const abilityMod = Math.floor((finalAbilityScore - 10) / 2);
    const firstLevelByClass: Record<string, number> = {
      Bardo: 4,
      "Clérigo": Math.max(1, 1 + abilityMod),
      Druida: Math.max(1, 1 + abilityMod),
      Feiticeiro: 2,
      Bruxo: 2,
      Mago: 6,
      "Artífice": Math.max(1, abilityMod),
    };
    return {
      cantrips: (isSpellcaster ? (cantripsByClass[className] || 0) : 0) + (hasRacialCantripChoice ? 1 : 0),
      spells: isSpellcaster ? (firstLevelByClass[className] || 0) : 0,
    };
  })();

  const getActiveChoiceSpec = () => {
    return selectedSubrace?.choice || selectedRace?.choice || null;
  };

  const getActiveChoiceBonuses = (): number[] => {
    const choiceSpec = getActiveChoiceSpec();
    if (!choiceSpec) return [];
    if (choiceSpec.allowsThreeScores && flexibleAsiMode === "three-ones") {
      return [1, 1, 1];
    }
    return choiceSpec.bonuses || Array(choiceSpec.count || 2).fill(choiceSpec.bonus || 1);
  };

  const handleFlexibleAttributeToggle = (stat: string) => {
    const choiceSpec = getActiveChoiceSpec();
    if (!choiceSpec) return;
    const maxCount = getActiveChoiceBonuses().length;

    setFlexibleAttributeSelections(prev => {
      if (prev.includes(stat)) {
        return prev.filter(s => s !== stat);
      } else {
        if (prev.length >= maxCount) {
          if (maxCount === 1) return [stat];
          return [...prev.slice(1), stat];
        }
        return [...prev, stat];
      }
    });
  };

  const renderFlexibleBonusSelectionBox = () => {
    const choiceSpec = getActiveChoiceSpec();
    if (!choiceSpec) return null;

    const activeBonuses = getActiveChoiceBonuses();
    const maxCount = activeBonuses.length;
    const allowedOptions = choiceSpec.options && choiceSpec.options.length > 0
      ? choiceSpec.options
      : ["FOR", "DES", "CON", "INT", "SAB", "CAR"];

    const statLabels: Record<string, string> = {
      FOR: "Força",
      DES: "Destreza",
      CON: "Constituição",
      INT: "Inteligência",
      SAB: "Sabedoria",
      CAR: "Carisma"
    };

    const chosenCount = flexibleAttributeSelections.length;
    const isComplete = chosenCount === maxCount;

    return (
      <div className="p-4 bg-[#1a1025]/60 border border-purple-500/30 rounded-xl space-y-3 shadow-[0_0_15px_rgba(168,85,247,0.08)] text-left mt-4">
        <div className="flex items-center justify-between flex-wrap gap-2 border-b border-purple-500/20 pb-2">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
            <div>
              <p className="font-heading text-xs font-bold text-white uppercase">Bônus de atributos</p>
              <p className="text-[10px] text-purple-300 font-serif">
                {activeBonuses.map(value => `+${value}`).join(" e ")} em atributos diferentes
              </p>
            </div>
          </div>
          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
            isComplete
              ? "bg-purple-950/80 border-purple-400/40 text-purple-200"
              : "bg-amber-500/10 border-amber-500/30 text-amber-300"
          }`}>
            {chosenCount} de {maxCount} {maxCount === 1 ? "escolhido" : "escolhidos"}
          </span>
        </div>
        {choiceSpec.allowsThreeScores && (
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Forma de distribuir os bônus">
            {[
              { id: "two-one" as FlexibleAsiMode, label: "+2 e +1", help: "Dois atributos" },
              { id: "three-ones" as FlexibleAsiMode, label: "+1, +1 e +1", help: "Três atributos" },
            ].map(option => (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  setFlexibleAsiMode(option.id);
                  setFlexibleAttributeSelections([]);
                }}
                aria-pressed={flexibleAsiMode === option.id}
                className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                  flexibleAsiMode === option.id
                    ? "border-purple-400 bg-purple-900/50 text-white"
                    : "border-white/10 bg-black/20 text-zinc-400 hover:border-purple-500/40"
                }`}
              >
                <span className="block text-xs font-bold">{option.label}</span>
                <span className="block text-[9px] mt-0.5 opacity-70">{option.help}</span>
              </button>
            ))}
          </div>
        )}
        <p className="text-[10px] text-[#8a8a93] leading-relaxed">
          Selecione exatamente {maxCount} {maxCount === 1 ? "atributo" : "atributos diferentes"}. A ordem da seleção define os bônus.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {allowedOptions.map((stat: string) => {
            const selectedIndex = flexibleAttributeSelections.indexOf(stat);
            const isSelected = selectedIndex >= 0;
            const displayedBonus = isSelected
              ? activeBonuses[selectedIndex]
              : activeBonuses[Math.min(flexibleAttributeSelections.length, activeBonuses.length - 1)];
            return (
              <button
                key={stat}
                type="button"
                onClick={() => handleFlexibleAttributeToggle(stat)}
                className={`min-h-[66px] py-2 px-2 text-[11px] leading-tight text-center font-bold font-heading rounded-lg border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                  isSelected
                    ? "bg-purple-900/60 border-purple-400 text-white shadow-[0_0_12px_rgba(168,85,247,0.3)] scale-[1.02]"
                    : "bg-[#07070b]/80 border-white/10 text-[#8a8a93] hover:text-white hover:border-purple-500/40"
                }`}
              >
                <span className="break-words">{statLabels[stat] || stat} ({stat})</span>
                <span className={`text-[10px] leading-none ${isSelected ? "text-purple-300 font-extrabold" : "text-zinc-500"}`}>
                  +{displayedBonus}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const [genMethod, setGenMethod] = useState<"point_buy" | "standard_array" | "dice_rolling" | "ai_recommend">("point_buy");
  const [rolledScores, setRolledScores] = useState<number[]>([]);
  
  // Proficiencies & Origin Feat
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedRacialSkills, setSelectedRacialSkills] = useState<string[]>([]);
  const [selectedOverlapSkills, setSelectedOverlapSkills] = useState<string[]>([]);
  const [selectedExpertise, setSelectedExpertise] = useState<string[]>([]);
  const [selectedOriginFeat, setSelectedOriginFeat] = useState<string>("");

  const racialSkillRules = getRacialSkillRules(selectedRace?.name, selectedSubrace?.id);
  const fixedRacialSkills = racialSkillRules.fixedSkills;
  const bgOverlapCount = (selectedBackground?.skills || []).filter((s: string) =>
    fixedRacialSkills.includes(s)
  ).length;
  
  // Spells
  const [selectedCantrips, setSelectedCantrips] = useState<string[]>([]);
  const [selectedSpells, setSelectedSpells] = useState<string[]>([]);
  
  // Identity
  const [name, setName] = useState("");
  const [alignment, setAlignment] = useState(ALIGNMENTS[4]);
  const [personalityTraits, setPersonalityTraits] = useState("");
  const [ideals, setIdeals] = useState("");
  const [bonds, setBonds] = useState("");
  const [flaws, setFlaws] = useState("");
  const [appearance, setAppearance] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiLore, setAiLore] = useState("");
  
  // Audio States
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  useEffect(() => {
    const handleStatus = (e: Event) => {
      const customEvent = e as CustomEvent;
      setIsMusicPlaying(customEvent.detail.playing);
    };
    window.addEventListener("codex-music-status", handleStatus);
    window.dispatchEvent(new Event("codex-music-request-status"));

    return () => {
      window.removeEventListener("codex-music-status", handleStatus);
    };
  }, []);

  const toggleMusic = () => {
    window.dispatchEvent(new Event("codex-music-toggle"));
  };

  // Portrait customizer states
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [showPortraitModal, setShowPortraitModal] = useState(false);
  const [customImageUrl, setCustomImageUrl] = useState("");
  const [generatingAiImage, setGeneratingAiImage] = useState(false);
  const [portraitSource, setPortraitSource] = useState<PortraitSource>("ai");
  const [portraitFraming, setPortraitFraming] = useState<PortraitFraming>("portrait");
  const [aiVisualBrief, setAiVisualBrief] = useState("");
  const [aiGender, setAiGender] = useState<AiGender>("masculino");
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
    if (!showPortraitModal) return;
    const body = document.body;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowPortraitModal(false);
    };
    body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [showPortraitModal]);

  // Scroll reset refs for race and class panels
  const raceDetailsScrollRef = useRef<HTMLDivElement>(null);
  const classDetailsScrollRef = useRef<HTMLDivElement>(null);

  // Reset scroll to top on selection change
  useEffect(() => {
    if (raceDetailsScrollRef.current) {
      raceDetailsScrollRef.current.scrollTop = 0;
    }
  }, [selectedRace]);

  useEffect(() => {
    if (classDetailsScrollRef.current) {
      classDetailsScrollRef.current.scrollTop = 0;
    }
  }, [selectedClass]);

  // Sync default race portrait
  useEffect(() => {
    setImageUrl(getRacePresetImage(selectedRace?.name));
  }, [selectedRace]);

  const generateAiImage = async () => {
    setGeneratingAiImage(true);
    try {
      const genderPrompt = GENDER_PROMPT_MAP[aiGender];
      const promptParts = [
        `gender: ${genderPrompt}`,
        `race: ${selectedRace?.name || 'Humano'}`,
        `class: ${selectedClass?.name || 'Guerreiro'}`
      ];
      if (aiVisualBrief) promptParts.push(`character brief: ${aiVisualBrief}`);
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
      const view = portraitFraming === "full-body" ? "full body shot" : "close-up portrait";
      const fullPrompt = `Premium D&D RPG character ${view}, ${desc}, highly detailed digital art, dark fantasy style, highly cinematic, dramatic lighting, game concept art`;

      const seed = Math.floor(Math.random() * 100000);
      const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(fullPrompt)}?width=1024&height=1024&model=flux&seed=${seed}&nologo=true`;
      
      const img = new Image();
      img.onload = () => {
        setImageUrl(url);
        setShowPortraitModal(false);
        setGeneratingAiImage(false);
      };
      img.onerror = () => {
        alert("A magia falhou e a imagem se perdeu no éter.");
        setGeneratingAiImage(false);
      };
      img.src = url;
    } catch (e) {
      console.error(e);
      alert("Erro ao conjurar a imagem.");
      setGeneratingAiImage(false);
    }
  };

  const generateRandomName = () => {
    const prefixes = ["Arth", "Kael", "Zane", "Shin", "Ryu", "Val", "Grom", "Thor", "Ael", "Eri", "Kuro", "Shiro", "Rex", "Leon", "Kira", "Jin", "Dante", "Guts", "Levi"];
    const suffixes = ["ur", "thas", "os", "ji", "taro", "dor", "mar", "grim", "rion", "wan", "suke", "yasha", "blood", "heart", "bane", "kage", "moon", "sun", "storm"];
    const first = prefixes[Math.floor(Math.random() * prefixes.length)];
    const last = suffixes[Math.floor(Math.random() * suffixes.length)];
    setName(first + last);
  };

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // ── MOBILE RESPONSIVENESS & ACCESSIBILITY STATES ──
  const [activeMobileDetail, setActiveMobileDetail] = useState<"race" | "class" | "background" | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const activeStepId = wizardSteps[step]?.id;
  const isMobileDetailOpen = Boolean(
    activeMobileDetail &&
    activeMobileDetail === activeStepId
  );

  // Drawer accessibility controls: Focus management, Escape closing, Body scroll lock
  useEffect(() => {
    const body = document.body;
    const mobileViewport = window.matchMedia("(max-width: 767px)");
    let focusTimer: ReturnType<typeof setTimeout> | undefined;

    const syncDrawerState = () => {
      const shouldLockScroll = isMobileDetailOpen && mobileViewport.matches;
      body.style.overflow = shouldLockScroll ? "hidden" : "";

      if (shouldLockScroll) {
        previousFocusRef.current = document.activeElement as HTMLElement;
        focusTimer = setTimeout(() => {
          document.getElementById("mobile-drawer-title")?.focus();
        }, 50);
      } else if (previousFocusRef.current) {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
    };

    syncDrawerState();
    mobileViewport.addEventListener("change", syncDrawerState);

    return () => {
      if (focusTimer) {
        clearTimeout(focusTimer);
      }
      mobileViewport.removeEventListener("change", syncDrawerState);
      body.style.overflow = "";
    };
  }, [isMobileDetailOpen]);

  // A detail sheet belongs only to the selection step that opened it.
  // Closing it on navigation prevents stale state from locking later steps.
  useEffect(() => {
    if (activeMobileDetail && activeMobileDetail !== activeStepId) {
      setActiveMobileDetail(null);
    }
  }, [activeMobileDetail, activeStepId]);

  // Escape key listener for the drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isMobileDetailOpen) {
        setActiveMobileDetail(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileDetailOpen]);

  // Focus trap inside the drawer
  const handleDrawerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !drawerRef.current) return;
    
    const focusableEls = drawerRef.current.querySelectorAll(
      'a[href], area[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex="0"]'
    );
    if (focusableEls.length === 0) return;

    const firstFocusableEl = focusableEls[0] as HTMLElement;
    const lastFocusableEl = focusableEls[focusableEls.length - 1] as HTMLElement;

    if (e.shiftKey) {
      if (document.activeElement === firstFocusableEl) {
        lastFocusableEl.focus();
        e.preventDefault();
      }
    } else {
      if (document.activeElement === lastFocusableEl) {
        firstFocusableEl.focus();
        e.preventDefault();
      }
    }
  };

  // ── SHARED RENDERING FUNCTIONS (Evita duplicação de JSX) ──

  const renderRaceDetailsContent = () => {
    if (!selectedRace) return null;
    const raceLore = getRaceLore(selectedRace.name);
    const subList = SUBRACES[selectedRace.name] || [];
    const hasMultipleSubraces = subList.length > 1;

    const getRaceSpecs = (raceName: string, subName?: string) => {
      const norm = normalizeString(raceName);
      const speedVal = calculateRaceSpeed(`${raceName} ${subName || ""}`);
      const speedLabel = `${String(speedVal).replace(".", ",")} metros`;
      if (["halfling", "gnomo", "goblin", "kobold", "fada", "harengon"].includes(norm)) {
        return { size: "Pequeno", speed: speedLabel };
      }
      return { size: "Médio", speed: speedLabel };
    };
    const specs = getRaceSpecs(selectedRace.name, selectedSubrace?.name);

    // Get current attribute bonuses
    let attributeBonusText = "";
    if (selectedSubrace) {
      const { fixedEntries, choiceText } = getSubraceBonusSummary(selectedSubrace);
      const parts: string[] = [];
      fixedEntries.forEach(([stat, val]) => parts.push(`${stat} +${val}`));
      if (choiceText) parts.push(choiceText);
      attributeBonusText = parts.join(", ");
    } else if (selectedRace) {
      const { fixedEntries, choiceText } = getSubraceBonusSummary(selectedRace);
      const parts: string[] = [];
      fixedEntries.forEach(([stat, val]) => parts.push(`${stat} +${val}`));
      if (choiceText) parts.push(choiceText);
      attributeBonusText = parts.join(", ");
    }

    return (
      <div className="space-y-6">
        {/* Tabs Header */}
        <div role="tablist" aria-label="Detalhes da Raça" className="flex border-b border-[#c9a84c]/20 shrink-0 bg-black/40 rounded-t-2xl overflow-hidden">
          <button
            id="race-tab-lore"
            role="tab"
            aria-selected={activeRaceTab === "lore"}
            aria-controls="race-panel-lore"
            tabIndex={activeRaceTab === "lore" ? 0 : -1}
            onClick={() => setActiveRaceTab("lore")}
            onKeyDown={(e) => handleTabKeyDown(e, "race")}
            className={`flex-1 py-3 text-xs uppercase font-heading font-black tracking-wider transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary cursor-pointer text-center ${
              activeRaceTab === "lore"
                ? "border-b-2 border-primary text-primary bg-[#1a1025]/30 font-bold"
                : "text-[#8a8a93] hover:text-[#e8dfc0] hover:bg-white/[0.01]"
            }`}
          >
            História e Lore
          </button>
          <button
            id="race-tab-mechanics"
            role="tab"
            aria-selected={activeRaceTab === "mechanics"}
            aria-controls="race-panel-mechanics"
            tabIndex={activeRaceTab === "mechanics" ? 0 : -1}
            onClick={() => setActiveRaceTab("mechanics")}
            onKeyDown={(e) => handleTabKeyDown(e, "race")}
            className={`flex-1 py-3 text-xs uppercase font-heading font-black tracking-wider transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary cursor-pointer text-center ${
              activeRaceTab === "mechanics"
                ? "border-b-2 border-primary text-primary bg-[#1a1025]/30 font-bold"
                : "text-[#8a8a93] hover:text-[#e8dfc0] hover:bg-white/[0.01]"
            }`}
          >
            Mecânicas e Regras
          </button>
        </div>

        <div className="space-y-6 p-4 sm:p-6">
          {activeRaceTab === "lore" && (
            <div
              id="race-panel-lore"
              role="tabpanel"
              aria-labelledby="race-tab-lore"
              className="space-y-5 animate-in fade-in duration-200 text-left"
            >
              <div className="flex flex-col sm:flex-row items-start gap-6">
                <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-2xl overflow-hidden shrink-0 border-2 border-[#c9a84c]/20 shadow-[0_0_20px_rgba(0,0,0,0.8)] relative group">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10" />
                  <img 
                    src={getRaceClassImage(selectedRace.name, selectedClass?.name)} 
                    alt={selectedRace.name} 
                    className="w-full h-full object-cover object-center scale-105 group-hover:scale-100 transition-transform duration-700 ease-out" 
                  />
                </div>
                
                <div className="space-y-3 min-w-0">
                  <div>
                    <span className="text-[9px] uppercase tracking-widest text-[#c9a84c] font-heading font-bold block">Linhagem Ancestral</span>
                    <h3 className="text-2xl sm:text-3xl font-heading font-black text-white uppercase tracking-wider truncate">{selectedRace.name}</h3>
                  </div>

                  {raceLore ? (
                    <p className="text-xs text-[#e8dfc0] italic font-serif leading-relaxed pl-3 border-l border-[#c9a84c]/40 py-0.5">
                      {raceLore.introduction}
                    </p>
                  ) : (
                    <p className="text-xs text-[#8a8a93] font-serif leading-relaxed">
                      {RACE_DETAILS_ENRICHMENT[selectedRace.name]?.lore || selectedRace.desc}
                    </p>
                  )}
                </div>
              </div>

              {raceLore ? (
                <div className="space-y-4 pt-2">
                  <div className="space-y-1">
                    <h4 className="text-[9px] font-heading font-bold text-[#c9a84c] uppercase tracking-widest">Quem são</h4>
                    <p className="text-xs text-[#8a8a93] font-serif leading-relaxed">{raceLore.identity}</p>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-[9px] font-heading font-bold text-[#c9a84c] uppercase tracking-widest">Como é jogar</h4>
                    <p className="text-xs text-[#8a8a93] font-serif leading-relaxed">{raceLore.gameplayFantasy}</p>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-[9px] font-heading font-bold text-[#c9a84c] uppercase tracking-widest">Imagine seu personagem</h4>
                    <ul className="list-disc pl-4 space-y-1">
                      {raceLore.characterIdeas.map((idea, i) => (
                        <li key={i} className="text-xs text-[#8a8a93] font-serif leading-relaxed">{idea}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3.5 bg-purple-950/10 border border-purple-900/30 rounded-xl space-y-1">
                    <span className="text-[9px] text-purple-300 uppercase font-bold tracking-widest">Pergunta para o jogador</span>
                    <p className="text-xs text-[#e8dfc0] font-serif italic leading-relaxed">“{raceLore.playerQuestion}”</p>
                  </div>
                </div>
              ) : (
                RACE_DETAILS_ENRICHMENT[selectedRace.name]?.quote && (
                  <div className="pl-4 border-l-2 border-[#c9a84c] py-1 bg-white/[0.01] rounded-r-md">
                    <p className="text-xs text-[#e8dfc0] italic font-serif leading-relaxed">
                      {RACE_DETAILS_ENRICHMENT[selectedRace.name].quote}
                    </p>
                  </div>
                )
              )}
            </div>
          )}

          {activeRaceTab === "mechanics" && (
            <div
              id="race-panel-mechanics"
              role="tabpanel"
              aria-labelledby="race-tab-mechanics"
              className="space-y-5 animate-in fade-in duration-200 text-left"
            >
              {/* 1. Resumo Mecânico (Topo) */}
              <div className="bg-[#0f0f18]/60 p-4 rounded-xl border border-white/5 space-y-2">
                <div className="flex flex-wrap gap-2.5 text-[10px] font-bold uppercase tracking-wider">
                  <span className="bg-primary/10 border border-primary/20 text-primary px-2.5 py-1 rounded-lg">
                    Tamanho: {specs.size}
                  </span>
                  <span className="bg-purple-950/40 border border-purple-500/20 text-purple-300 px-2.5 py-1 rounded-lg">
                    Deslocamento: {specs.speed}
                  </span>
                  {attributeBonusText && (
                    <span className="bg-amber-950/40 border border-amber-500/20 text-amber-300 px-2.5 py-1 rounded-lg">
                      Bônus: {attributeBonusText}
                    </span>
                  )}
                </div>
                {getRacePresentation(selectedRace.name)?.recommendedFor && (
                  <p className="text-[10px] text-gray-400 mt-1">
                    <span className="text-[#c9a84c] uppercase font-bold tracking-wider mr-1">Bom para:</span>
                    {getRacePresentation(selectedRace.name)!.recommendedFor}
                  </p>
                )}
              </div>

              {/* 2. O que você recebe agora */}
              {RACE_DETAILS_ENRICHMENT[selectedRace.name]?.traits && (
                <div className="space-y-2">
                  <p className="text-[10px] font-heading font-bold text-gray-500 uppercase tracking-widest">Habilidades Raciais Inatas</p>
                  <div className="divide-y divide-white/5 border-t border-b border-white/5">
                    {RACE_DETAILS_ENRICHMENT[selectedRace.name].traits.map((trait, idx) => {
                      const featureDetail = getFeatureDetail(trait.name, trait.desc);
                      const hasDetails = hasUsefulFeatureDetails(featureDetail);
                      return (
                        <div key={idx} className="flex justify-between items-center py-2.5">
                          <div className="pr-4">
                            <span className="text-xs font-bold text-white block">{trait.name}</span>
                            <span className="text-[10px] text-gray-400 block mt-0.5">{trait.desc}</span>
                          </div>
                          {hasDetails && (
                            <button
                              type="button"
                              onClick={() => setActiveRacialFeature(featureDetail)}
                              className="text-primary hover:text-white transition-colors p-1 shrink-0"
                              aria-label={`Ver detalhes de ${trait.name}`}
                            >
                              <Info className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3. Suas Escolhas (Somente quando relevante / múltiplas subraças) */}
              {hasMultipleSubraces && (
                <div className="space-y-3 pt-2">
                  <div className="flex justify-between items-center">
                    <p className="text-[10px] font-heading font-bold text-[#c9a84c] uppercase tracking-widest">Suas Escolhas</p>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      selectedSubrace 
                        ? "bg-zinc-800 text-gray-400" 
                        : "bg-amber-500/10 border border-amber-500/20 text-amber-400"
                    }`}>
                      {selectedSubrace ? `Selecionada: ${selectedSubrace.name}` : "Subraça: 0 de 1 selecionada"}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-2.5">
                    {subList.map((sub: any) => {
                      const isSubSelected = selectedSubrace?.id === sub.id;
                      return (
                        <div
                          key={sub.id}
                          role="radio"
                          aria-checked={isSubSelected}
                          tabIndex={0}
                          onClick={() => setSelectedSubrace(sub)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedSubrace(sub);
                            }
                          }}
                          className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                            isSubSelected
                              ? "bg-[#1a1025]/50 border-primary shadow-[0_0_20px_rgba(201,168,76,0.15)]"
                              : "bg-[#07070b]/60 border-zinc-900 hover:border-zinc-800"
                          }`}
                        >
                          <div className="flex justify-between items-center flex-wrap gap-2">
                            <span className="font-heading text-xs font-bold text-white uppercase">{sub.name}</span>
                            <div className="flex gap-1.5 flex-wrap">
                              {(() => {
                                const { fixedEntries, choiceText } = getSubraceBonusSummary(sub);
                                return (
                                  <>
                                    {fixedEntries.map(([stat, val]) => (
                                      <span key={stat} className="bg-primary/10 border border-primary/20 text-primary font-bold text-[9px] px-1.5 py-0.5 rounded">
                                        {stat} +{val}
                                      </span>
                                    ))}
                                    {choiceText && (
                                      <span className="bg-purple-500/10 border border-purple-500/20 text-purple-300 font-bold text-[9px] px-1.5 py-0.5 rounded">
                                        {choiceText}
                                      </span>
                                    )}
                                  </>
                                );
                              })()}
                            </div>
                          </div>
                          <p className="text-[10px] text-[#8a8a93] italic mt-1.5 font-serif leading-relaxed">"{sub.desc}"</p>
                          <div className="flex flex-wrap gap-1.5 mt-3">
                            {sub.traits.map((t: any, traitIdx: number) => {
                              const featureDetail = getFeatureDetail(t, "Habilidade da subraça.");
                              const hasDetails = hasUsefulFeatureDetails(featureDetail);
                              return (
                                <span
                                  key={traitIdx}
                                  className="inline-flex items-center gap-1 bg-zinc-800/80 text-[#e8dfc0] text-[9px] px-2 py-0.5 rounded border border-white/5 font-medium cursor-default"
                                >
                                  {t}
                                  {hasDetails && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveRacialFeature(featureDetail);
                                      }}
                                      className="text-[#c9a84c] hover:text-white transition-colors ml-0.5"
                                      aria-label={`Detalhes de ${t}`}
                                    >
                                      <Info className="w-2.5 h-2.5" />
                                    </button>
                                  )}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {renderFlexibleBonusSelectionBox()}
                </div>
              )}

              {/* Para linhagens de sub-raça única (ex: Golias, Orc, Tabaxi, Centauro, etc.), exibe a distribuição flexível diretamente */}
              {!hasMultipleSubraces && renderFlexibleBonusSelectionBox()}

              {/* Talento de Nível 1 do Humano Variante */}
              {racialSkillRules.grantsOriginFeat && (
                <div className="p-4 bg-[#1a1025]/60 border border-amber-500/30 rounded-xl space-y-3 text-left mt-3">
                  <div className="flex items-center justify-between gap-2 border-b border-amber-500/20 pb-2">
                    <div>
                      <p className="font-heading text-xs font-bold text-amber-300 uppercase">Talento de Humano Variante (Nível 1)</p>
                      <p className="text-[10px] text-[#8a8a93]">Escolha 1 talento oficial concedido pela sua linhagem no 1º nível.</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                      selectedOriginFeat
                        ? "bg-amber-950/60 border-amber-400/40 text-amber-200"
                        : "bg-amber-500/10 border-amber-500/30 text-amber-300"
                    }`}>
                      {selectedOriginFeat ? "1 de 1 escolhido" : "0 de 1 escolhido"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto custom-scrollbar pr-1">
                    {DND_FEATS.map((feat) => {
                      const active = selectedOriginFeat === feat.name;
                      return (
                        <button
                          key={feat.name}
                          type="button"
                          onClick={() => setSelectedOriginFeat(feat.name)}
                          className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                            active
                              ? "bg-amber-950/40 border-amber-400 text-white"
                              : "bg-black/30 border-white/10 text-gray-300 hover:border-amber-500/40"
                          }`}
                        >
                          <span className={`block text-[11px] font-bold ${active ? "text-amber-300" : "text-white"}`}>{feat.name}</span>
                          <span className="block text-[9px] text-gray-400 line-clamp-2 mt-0.5">{feat.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderClassDetailsContent = () => {
    if (!selectedClass) return null;
    const classLore = getClassLore(selectedClass.name);
    const classPresentation = getClassPresentation(selectedClass.name);
    const starterKit = getClassStarterKit(selectedClass.name);
    const equipText = starterKit.map(item => item.name).join(", ");
    const subclassLevel = getSubclassChoiceLevel(selectedClass.name);

    return (
      <div className="space-y-6">
        {/* Tabs Header */}
        <div role="tablist" aria-label="Detalhes da Classe" className="flex border-b border-[#c9a84c]/20 shrink-0 bg-black/40 rounded-t-2xl overflow-hidden">
          <button
            id="class-tab-lore"
            role="tab"
            aria-selected={activeClassTab === "lore"}
            aria-controls="class-panel-lore"
            tabIndex={activeClassTab === "lore" ? 0 : -1}
            onClick={() => setActiveClassTab("lore")}
            onKeyDown={(e) => handleTabKeyDown(e, "class")}
            className={`flex-1 py-3 text-xs uppercase font-heading font-black tracking-wider transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary cursor-pointer text-center ${
              activeClassTab === "lore"
                ? "border-b-2 border-primary text-primary bg-[#1a1025]/30 font-bold"
                : "text-[#8a8a93] hover:text-[#e8dfc0] hover:bg-white/[0.01]"
            }`}
          >
            História e Lore
          </button>
          <button
            id="class-tab-mechanics"
            role="tab"
            aria-selected={activeClassTab === "mechanics"}
            aria-controls="class-panel-mechanics"
            tabIndex={activeClassTab === "mechanics" ? 0 : -1}
            onClick={() => setActiveClassTab("mechanics")}
            onKeyDown={(e) => handleTabKeyDown(e, "class")}
            className={`flex-1 py-3 text-xs uppercase font-heading font-black tracking-wider transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary cursor-pointer text-center ${
              activeClassTab === "mechanics"
                ? "border-b-2 border-primary text-primary bg-[#1a1025]/30 font-bold"
                : "text-[#8a8a93] hover:text-[#e8dfc0] hover:bg-white/[0.01]"
            }`}
          >
            Mecânicas e Regras
          </button>
        </div>

        <div className="space-y-6 p-4 sm:p-6">
          {activeClassTab === "lore" && (
            <div
              id="class-panel-lore"
              role="tabpanel"
              aria-labelledby="class-tab-lore"
              className="space-y-5 animate-in fade-in duration-200 text-left"
            >
              <div className="flex flex-col sm:flex-row items-start gap-6">
                <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-2xl overflow-hidden shrink-0 border-2 border-[#c9a84c]/20 shadow-[0_0_20px_rgba(0,0,0,0.8)] relative group">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10" />
                  <img 
                    src={getClassPresetImage(selectedClass.name)} 
                    alt={selectedClass.name} 
                    className="w-full h-full object-cover object-center scale-105 group-hover:scale-100 transition-transform duration-700 ease-out" 
                  />
                </div>

                <div className="space-y-3 min-w-0">
                  <div>
                    <span className="text-[9px] uppercase tracking-widest text-[#c9a84c] font-heading font-bold block">Caminho & Vocação</span>
                    <h3 className="text-2xl sm:text-3xl font-heading font-black text-white uppercase tracking-wider truncate">{selectedClass.name}</h3>
                  </div>
                  {classLore ? (
                    <p className="text-xs text-[#e8dfc0] italic font-serif leading-relaxed pl-3 border-l border-[#c9a84c]/40 py-0.5">
                      {classLore.introduction}
                    </p>
                  ) : (
                    <p className="text-xs text-[#8a8a93] font-serif leading-relaxed">
                      {selectedClass.desc}
                    </p>
                  )}
                </div>
              </div>

              {classLore && (
                <div className="space-y-4 pt-2">
                  <div className="space-y-1">
                    <h4 className="text-[9px] font-heading font-bold text-[#c9a84c] uppercase tracking-widest">Quem são</h4>
                    <p className="text-xs text-[#8a8a93] font-serif leading-relaxed">{classLore.identity}</p>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-[9px] font-heading font-bold text-[#c9a84c] uppercase tracking-widest">Como é jogar</h4>
                    <p className="text-xs text-[#8a8a93] font-serif leading-relaxed">{classLore.gameplayFantasy}</p>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-[9px] font-heading font-bold text-[#c9a84c] uppercase tracking-widest">Imagine seu personagem</h4>
                    <ul className="list-disc pl-4 space-y-1">
                      {classLore.characterIdeas.map((idea, i) => (
                        <li key={i} className="text-xs text-[#8a8a93] font-serif leading-relaxed">{idea}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3.5 bg-purple-950/10 border border-purple-900/30 rounded-xl space-y-1">
                    <span className="text-[9px] text-purple-300 uppercase font-bold tracking-widest">Pergunta para o jogador</span>
                    <p className="text-xs text-[#e8dfc0] font-serif italic leading-relaxed">“{classLore.playerQuestion}”</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeClassTab === "mechanics" && (
            <div
              id="class-panel-mechanics"
              role="tabpanel"
              aria-labelledby="class-tab-mechanics"
              className="space-y-5 animate-in fade-in duration-200 text-left"
            >
              {/* 1. Resumo Mecânico (Topo) */}
              <div className="bg-[#0f0f18]/60 p-4 rounded-xl border border-white/5 space-y-2.5">
                <div className="flex flex-wrap gap-2.5 text-[10px] font-bold uppercase tracking-wider">
                  <span className="bg-primary/10 border border-primary/20 text-primary px-2.5 py-1 rounded-lg">
                    Dado de Vida: {selectedClass.hitDie}
                  </span>
                  <span className="bg-purple-950/40 border border-purple-500/20 text-purple-300 px-2.5 py-1 rounded-lg">
                    Atributo Principal: {selectedClass.primaryStat}
                  </span>
                  {classPresentation?.profile && (
                    <span className="bg-amber-950/40 border border-amber-500/20 text-amber-300 px-2.5 py-1 rounded-lg">
                      Perfil: {classPresentation.profile}
                    </span>
                  )}
                </div>

                {classPresentation?.summary && (
                  <p className="text-xs text-[#8a8a93] font-serif leading-relaxed">{classPresentation.summary}</p>
                )}

                {/* Proficiências de Armadura e Armas */}
                <div className="space-y-1 pt-1 border-t border-white/5">
                  {classPresentation?.armors && (
                    <p className="text-[10px] text-gray-300">
                      <span className="text-[#c9a84c] uppercase font-bold tracking-wider mr-1">Armaduras:</span>
                      {classPresentation.armors}
                    </p>
                  )}
                  {classPresentation?.weapons && (
                    <p className="text-[10px] text-gray-300">
                      <span className="text-[#c9a84c] uppercase font-bold tracking-wider mr-1">Armas:</span>
                      {classPresentation.weapons}
                    </p>
                  )}
                </div>

                {/* Salvaguardas Proficientes */}
                {classPresentation?.savingThrows && (
                  <div className="pt-1 border-t border-white/5 flex items-center gap-2">
                    <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Salvaguardas Proficientes:</span>
                    <div className="flex gap-1.5">
                      {classPresentation.savingThrows.map((st) => (
                        <span key={st} className="bg-blue-950/60 border border-blue-500/30 text-blue-300 font-bold text-[9px] px-2 py-0.5 rounded">
                          {st}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {classPresentation?.recommendedFor && (
                  <p className="text-[10px] text-gray-400 pt-1">
                    <span className="text-[#c9a84c] uppercase font-bold tracking-wider mr-1">Bom para:</span>
                    {classPresentation.recommendedFor}
                  </p>
                )}
              </div>

              {/* 2. O que você recebe agora */}
              {getClassFeatures(selectedClass.name).length > 0 && (
                <div className="space-y-2">
                  <p className="text-[10px] font-heading font-bold text-gray-500 uppercase tracking-widest font-heading">
                    Características da Classe (Nível 1)
                  </p>
                  <div className="divide-y divide-white/5 border-t border-b border-white/5">
                    {getClassFeatures(selectedClass.name).map((feat, idx) => {
                      const featureDetail = getClassFeatureDetail(feat.name, feat.shortDescription);
                      return (
                        <div key={idx} className="flex justify-between items-center py-2.5">
                          <div className="pr-4">
                            <span className="text-xs font-bold text-white block">{feat.name}</span>
                            <span className="text-[10px] text-gray-400 block mt-0.5">{feat.shortDescription}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveRacialFeature(featureDetail)}
                            className="text-primary hover:text-white transition-colors p-1 shrink-0"
                            aria-label={`Ver detalhes de ${feat.name}`}
                          >
                            <Info className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3. Suas Escolhas nesta etapa */}
              <div className="space-y-2">
                <p className="text-[10px] font-heading font-bold text-gray-500 uppercase tracking-widest">Suas Escolhas nesta etapa</p>
                <div className="flex items-center gap-2 bg-zinc-950/20 border border-zinc-800 p-3.5 rounded-xl">
                  <span className="text-xs text-gray-400 font-medium">Classe Selecionada:</span>
                  <span className="text-xs font-bold text-white uppercase">{selectedClass.name}</span>
                  <span className="ml-auto text-[10px] text-[#8a8a93] bg-zinc-800/80 px-2 py-0.5 rounded">Concluído</span>
                </div>

                {selectedClass.name === "Guerreiro" && (
                  <div className="mt-3 space-y-2 pt-2 border-t border-zinc-800">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-primary font-bold uppercase tracking-wider">Estilo de Combate (Nível 1)</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        selectedFightingStyle ? "bg-zinc-800 text-gray-300 border border-zinc-700" : "bg-amber-500/10 border border-amber-500/20 text-amber-400"
                      }`}>
                        {selectedFightingStyle ? `Selecionado: ${selectedFightingStyle}` : "Estilo: 0 de 1 selecionado"}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {DND_FIGHTING_STYLES.map((fs) => {
                        const isSelected = selectedFightingStyle === fs.name;
                        return (
                          <button
                            key={fs.name}
                            type="button"
                            onClick={() => setSelectedFightingStyle(fs.name)}
                            className={`w-full text-left p-3 rounded-xl border transition-all flex flex-col gap-1 cursor-pointer ${
                              isSelected
                                ? "bg-primary/15 border-primary shadow-[0_0_15px_rgba(201,168,76,0.15)] scale-[1.01]"
                                : "bg-black/30 border-white/5 hover:border-white/20 hover:bg-white/5"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className={`text-xs font-bold ${isSelected ? "text-primary" : "text-white"}`}>{fs.name}</span>
                              {isSelected && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
                            </div>
                            <p className="text-[10px] text-gray-400 leading-relaxed">{fs.desc}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {subclassLevel === 1 && (
                  <div className="mt-3 space-y-2 pt-3 border-t border-zinc-800">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-primary font-bold uppercase tracking-wider">
                        {selectedClass.name === "Clérigo" ? "Domínio Divino" : selectedClass.name === "Bruxo" ? "Patrono Transcendental" : "Origem Feiticeira"} (Nível 1)
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        selectedSubclass ? "bg-zinc-800 text-gray-300 border border-zinc-700" : "bg-amber-500/10 border border-amber-500/20 text-amber-400"
                      }`}>
                        {selectedSubclass ? `Selecionada: ${selectedSubclass.name}` : "0 de 1 selecionada"}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-500">Esta escolha faz parte da criação no conjunto de regras de 2014 e define recursos já no primeiro nível.</p>
                    <div className="grid grid-cols-1 gap-2">
                      {(SUBCLASSES[selectedClass.name] || []).map((sub: any) => {
                        const active = selectedSubclass?.name === sub.name;
                        return (
                          <button
                            type="button"
                            key={sub.name}
                            aria-pressed={active}
                            onClick={() => setSelectedSubclass(sub)}
                            className={`w-full rounded-xl border p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                              active ? "border-primary bg-primary/15" : "border-white/5 bg-black/30 hover:border-white/20"
                            }`}
                          >
                            <span className={`block text-xs font-bold ${active ? "text-primary" : "text-white"}`}>{sub.name}</span>
                            <span className="mt-1 block text-[10px] leading-relaxed text-gray-400">{sub.desc}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Equipamento Inicial (Simplificado) */}
              {equipText && (
                <div className="space-y-2">
                  <p className="text-[10px] font-heading font-bold text-gray-500 uppercase tracking-widest">Equipamento Inicial</p>
                  <div className="p-3.5 bg-black/20 border border-white/5 rounded-xl">
                    <p className="text-xs text-[#8a8a93] leading-relaxed font-serif">{equipText}</p>
                  </div>
                </div>
              )}

              {/* 5. Especialização Futura (Caminho de Especialização) */}
              <div className="pt-2 border-t border-white/5">
                <div className="flex items-center gap-2 text-[10px] text-gray-400 font-medium">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-[#8a8a93]">Nível {subclassLevel}</span>
                  {subclassLevel > 1 ? (
                    <span>Especialização de Classe (Subclasse) desbloqueada no nível <strong>{subclassLevel}</strong>.</span>
                  ) : (
                    <span>A especialização desta classe é escolhida agora, no nível <strong>1</strong>.</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };


  const renderBackgroundDetailsContent = () => {
    if (!selectedBackground) return null;
    return (
      <div className="space-y-6 text-left p-4 sm:p-6">
        <div>
          <h3 className="text-2xl font-heading font-black text-white uppercase">{selectedBackground.name}</h3>
          <div className="flex gap-2 items-start mt-2 border-l-2 border-[#c9a84c] pl-3 py-1 bg-white/[0.02] rounded-r">
            <Quote className="w-4 h-4 text-[#c9a84c] shrink-0 mt-0.5" />
            <p className="text-xs text-[#c9a84c] italic font-serif leading-relaxed">"{selectedBackground.quote}"</p>
          </div>
          <p className="text-xs text-[#8a8a93] mt-4 font-serif leading-relaxed">{selectedBackground.desc}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Skills */}
          <div className="space-y-2 bg-black/40 p-4 rounded-xl border border-white/5">
            <div className="flex items-center gap-2">
              <Swords className="w-4 h-4 text-primary" />
              <p className="text-[10px] font-heading font-bold text-primary/80 uppercase tracking-widest">Perícias</p>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {selectedBackground.skills.map((skill: string) => (
                <span key={skill} className="bg-primary/15 border border-primary/30 text-primary font-bold text-[10px] px-2 py-1 rounded-md">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Languages */}
          {selectedBackground.languages && (
            <div className="space-y-2 bg-black/40 p-4 rounded-xl border border-white/5">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-400" />
                <p className="text-[10px] font-heading font-bold text-blue-400/80 uppercase tracking-widest">Idiomas</p>
              </div>
              <ul className="list-disc pl-4 text-[10px] text-gray-300 space-y-1">
                {selectedBackground.languages.map((lang: string, i: number) => <li key={i}>{lang}</li>)}
              </ul>
            </div>
          )}

          {/* Tools */}
          {selectedBackground.tools && (
            <div className="space-y-2 bg-black/40 p-4 rounded-xl border border-white/5">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-orange-400" />
                <p className="text-[10px] font-heading font-bold text-orange-400/80 uppercase tracking-widest">Ferramentas</p>
              </div>
              <ul className="list-disc pl-4 text-[10px] text-gray-300 space-y-1">
                {selectedBackground.tools.map((tool: string, i: number) => <li key={i}>{tool}</li>)}
              </ul>
            </div>
          )}

          {/* Vehicles */}
          {selectedBackground.vehicles && (
            <div className="space-y-2 bg-black/40 p-4 rounded-xl border border-white/5">
              <div className="flex items-center gap-2">
                <Ship className="w-4 h-4 text-cyan-400" />
                <p className="text-[10px] font-heading font-bold text-cyan-400/80 uppercase tracking-widest">Veículos</p>
              </div>
              <ul className="list-disc pl-4 text-[10px] text-gray-300 space-y-1">
                {selectedBackground.vehicles.map((v: string, i: number) => <li key={i}>{v}</li>)}
              </ul>
            </div>
          )}
        </div>

        {/* Equipment with Icons */}
        <div className="space-y-3 bg-black/40 p-4 rounded-xl border border-white/5">
          <div className="flex items-center gap-2">
            <Backpack className="w-4 h-4 text-green-400" />
            <p className="text-[10px] font-heading font-bold text-green-400/80 uppercase tracking-widest">Equipamento do Antecedente ({selectedBackground.name})</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
            {selectedBackground.equipment.map((eq: string, i: number) => {
              const iconPath = getBackgroundEquipIcon(eq);
              return (
                <div key={i} className="flex items-center gap-2.5 bg-green-900/10 border border-green-500/20 text-green-300 text-[10px] px-3 py-2 rounded-lg hover:bg-green-900/20 transition-colors">
                  {iconPath ? (
                    <div className="relative w-8 h-10 shrink-0">
                      <NextImage src={iconPath} alt={eq} fill className="object-contain drop-shadow-[0_0_3px_rgba(110,184,103,0.4)]" sizes="32px" />
                    </div>
                  ) : (
                    <Backpack className="w-4 h-4 text-green-500/60 shrink-0" />
                  )}
                  <span className="font-medium leading-tight">{eq}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Equipment of the Class */}
        {selectedClass && (
          <div className="space-y-3 bg-[#0f0f18]/90 p-4 rounded-xl border border-[#c9a84c]/20">
            <div className="flex items-center gap-2">
              <Sword className="w-4 h-4 text-[#c9a84c]" />
              <p className="text-[10px] font-heading font-bold text-[#c9a84c]/80 uppercase tracking-widest">Equipamento da Classe ({selectedClass.name})</p>
            </div>
            <p className="text-[9px] text-gray-500 -mt-1">Kits e armas iniciais oficiais concedidos por sua vocação.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
              {getClassStarterKit(selectedClass.name).map((item, i) => {
                return (
                  <div key={i} className="flex items-center gap-2.5 bg-yellow-900/5 border border-yellow-500/10 text-[#e8dfc0] text-[10px] px-3 py-2.5 rounded-lg hover:bg-yellow-900/10 transition-colors">
                    {item.type === "Arma" ? (
                      <Sword className="w-3.5 h-3.5 text-red-400/80 shrink-0" />
                    ) : item.type === "Armadura" || item.type === "Escudo" ? (
                      <Shield className="w-3.5 h-3.5 text-blue-400/80 shrink-0" />
                    ) : (
                      <Backpack className="w-3.5 h-3.5 text-[#c9a84c]/60 shrink-0" />
                    )}
                    <span className="font-medium leading-tight">{item.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Feature */}
        <div className="space-y-2 bg-gradient-to-br from-yellow-900/20 to-black/40 p-4 rounded-xl border border-yellow-500/20">
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-yellow-500" />
            <p className="text-[10px] font-heading font-bold text-yellow-500/80 uppercase tracking-widest">Habilidade: {selectedBackground.featureName}</p>
          </div>
          <p className="text-xs text-gray-300 font-serif leading-relaxed mt-1">{selectedBackground.featureDesc}</p>
        </div>
      </div>
    );
  };

  const getStepValidationMessage = () => {
    const currentStepId = wizardSteps[step]?.id;
    if (currentStepId === "race") {
      if (!selectedRace) {
        return "Selecione uma linhagem ancestral.";
      }
      const choiceSpec = getActiveChoiceSpec();
      const requiredChoices = getActiveChoiceBonuses().length;
      if (choiceSpec && flexibleAttributeSelections.length !== requiredChoices) {
        return `Escolha ${requiredChoices} atributo(s) à escolha em 'Mecânicas e Regras' (${flexibleAttributeSelections.length}/${requiredChoices} escolhidos).`;
      }
      if (racialSkillRules.grantsOriginFeat && !selectedOriginFeat) {
        return "Escolha 1 Talento de Nível 1 do Humano Variante na aba 'Mecânicas e Regras'.";
      }
    }
    if (currentStepId === "class") {
      if (!selectedClass) {
        return "Escolha o caminho do seu herói.";
      }
      if (selectedClass.name === "Guerreiro" && !selectedFightingStyle) {
        return "Selecione um Estilo de Combate disponível para o Guerreiro na aba 'Mecânicas e Regras'.";
      }
      if (getSubclassChoiceLevel(selectedClass.name) === 1 && !selectedSubclass) {
        return `Selecione a especialização de ${selectedClass.name} disponível no Nível 1 na aba 'Mecânicas e Regras'.`;
      }
    }
    if (currentStepId === "background" && !selectedBackground) {
      return "Selecione um antecedente.";
    }
    if (currentStepId === "stats") {
      const choiceSpec = getActiveChoiceSpec();
      const requiredChoices = getActiveChoiceBonuses().length;
      if (choiceSpec && flexibleAttributeSelections.length !== requiredChoices) {
        return `Escolha ${requiredChoices} atributo(s) racial(is) extra(s) para avançar (${flexibleAttributeSelections.length}/${requiredChoices} escolhidos).`;
      }
      if (genMethod === "point_buy" && !validatePointBuy(baseStats)) {
        const remainingPointBuyPoints = 27 - Object.values(baseStats)
          .reduce((total, score) => total + (POINT_BUY_COSTS[score] || 0), 0);
        if (remainingPointBuyPoints > 0) {
          return `Distribua todos os pontos (${remainingPointBuyPoints} restantes).`;
        }
        if (remainingPointBuyPoints < 0) {
          return `Excesso de pontos distribuídos (${Math.abs(remainingPointBuyPoints)} excedidos).`;
        }
        return "Cada atributo deve estar estritamente entre 8 e 15.";
      }
    }
    if (currentStepId === "skills") {
      const remainingSkills = selectedClass ? (selectedClass.skillsCount - selectedSkills.length) : 0;
      if (remainingSkills !== 0) {
        return `Escolha mais ${Math.abs(remainingSkills)} perícia(s) de classe para avançar.`;
      }
      if (racialSkillRules.choiceCount > 0 && selectedRacialSkills.length !== racialSkillRules.choiceCount) {
        return `Escolha ${racialSkillRules.choiceCount} perícia(s) racial(is) extra(s) (${selectedRacialSkills.length}/${racialSkillRules.choiceCount}).`;
      }
      if (bgOverlapCount > 0 && selectedOverlapSkills.length !== bgOverlapCount) {
        return `Escolha ${bgOverlapCount} perícia(s) substituta(s) pela sobreposição entre Raça e Antecedente (${selectedOverlapSkills.length}/${bgOverlapCount}).`;
      }
      if (selectedClass?.name === "Ladino" && selectedExpertise.length !== 2) {
        return `Escolha 2 especializações do Ladino (${selectedExpertise.length}/2 escolhidas).`;
      }
    }
    if (currentStepId === "spells" && (isSpellcaster || hasRacialCantripChoice)) {
      const targetCantripCount = spellSelection.cantrips;
      const targetSpellCount = spellSelection.spells;
      const remainingCantrips = targetCantripCount - selectedCantrips.length;
      const remainingSpells = targetSpellCount - selectedSpells.length;
      if (remainingCantrips !== 0 || remainingSpells !== 0) {
        let msg = "";
        if (remainingCantrips > 0) msg += `Selecione ${remainingCantrips} Truque(s)`;
        if (remainingSpells > 0) msg += `${msg ? " e " : ""}Selecione ${remainingSpells} Magia(s)`;
        return `${msg}.`;
      }
    }
    if (currentStepId === "identity" && !name.trim()) {
      return "Digite o nome da sua lenda para avançar.";
    }
    return null;
  };

  const validationMsg = getStepValidationMessage();
  const isNextDisabled = !!validationMsg;

  const tryAdvanceTo = (targetStepId: string): boolean => {
    const currentStepId = wizardSteps[step]?.id;
    const msg = getStepValidationMessage();
    if (msg) {
      if (currentStepId === "race" && activeRaceTab !== "mechanics") {
        setActiveRaceTab("mechanics");
      }
      if (currentStepId === "class" && activeClassTab !== "mechanics") {
        setActiveClassTab("mechanics");
      }
      setError(msg);
      return false;
    }
    setError("");
    setStep(getStepIndex(targetStepId));
    return true;
  };

  const renderNavigationFooter = (position: 'desktop' | 'mobile') => {
    const isMobile = position === 'mobile';
    const containerClasses = isMobile
      ? "md:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-md border-t border-border p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] flex justify-between items-center gap-4"
      : "hidden md:flex justify-between items-center pt-4 border-t border-white/5";

    const currentStepId = wizardSteps[step]?.id;
    const isLastStep = step === wizardSteps.length - 1;

    const handleNextClick = () => {
      if (isNextDisabled) return;
      
      if (currentStepId === "stats" && genMethod === "point_buy" && !validatePointBuy(baseStats)) {
        setError("Todos os atributos base devem ficar entre 8 e 15 e gastar exatamente 27 pontos.");
        return;
      }
      
      setError("");
      if (isLastStep) {
        handleSave();
      } else {
        setStep(prev => prev + 1);
      }
    };

    const handleBackClick = () => {
      if (step > 0) {
        setStep(prev => prev - 1);
      }
    };

    return (
      <div className={containerClasses}>
        {step > 0 ? (
          <button 
            type="button"
            onClick={handleBackClick} 
            className="text-xs font-bold text-[#8a8a93] hover:text-white transition-colors cursor-pointer py-2 px-3 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded-lg"
          >
            Voltar
          </button>
        ) : (
          <div />
        )}

        <div className="flex flex-col items-end gap-1">
          {isNextDisabled && (
            <span className="text-[9px] font-medium text-amber-500/90 font-serif italic text-right max-w-[200px] truncate leading-none">
              {validationMsg}
            </span>
          )}
          <Button 
            type="button"
            onClick={handleNextClick} 
            disabled={isNextDisabled || (isLastStep && saving)}
            className="btn-gold text-xs px-6 py-4.5 font-bold rounded-xl flex items-center gap-1.5 shrink-0"
          >
            {isLastStep ? (saving ? "Consagrando..." : "Consagrar Herói") : "Prosseguir"} <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  };

  // Subraces effect
  useEffect(() => {
    const subList = SUBRACES[selectedRace.name];
    if (subList && subList.length > 0) {
      setSelectedSubrace(subList[0]);
    } else {
      setSelectedSubrace(null);
    }
    setFlexibleAttributeSelections([]);
    setFlexibleAsiMode("two-one");
    setSelectedRacialSkills([]);
    setSelectedOverlapSkills([]);
    setSelectedOriginFeat("");
    setActiveRaceTab("lore");
  }, [selectedRace]);

  // Reset flexible choices when switching subrace
  useEffect(() => {
    setFlexibleAttributeSelections([]);
    setFlexibleAsiMode("two-one");
    setSelectedRacialSkills([]);
    setSelectedOverlapSkills([]);
    setSelectedOriginFeat("");
  }, [selectedSubrace?.id]);

  // Reset overlap replacement skills when background changes
  useEffect(() => {
    setSelectedOverlapSkills([]);
  }, [selectedBackground?.id]);

  // Reset the subclass when the class changes. Level-1 subclasses are selected
  // explicitly in the class step; later subclasses are selected on level-up.
  useEffect(() => {
    if (!selectedClass) return;
    setSelectedSubclass(null);
    setSelectedSkills([]);
    setSelectedExpertise([]);
    setActiveClassTab("lore");
  }, [selectedClass]);

  // Point Buy calc
  const calculateSpentPoints = () => {
    return Object.values(baseStats).reduce((acc, score) => acc + (POINT_BUY_COSTS[score] || 0), 0);
  };
  const pointsRemaining = 27 - calculateSpentPoints();

  const handleStatChange = (stat: string, val: number) => {
    const currentScore = baseStats[stat];
    const newScore = currentScore + val;
    if (newScore < 8 || newScore > 15) return;
    
    const currentCost = POINT_BUY_COSTS[currentScore] || 0;
    const newCost = POINT_BUY_COSTS[newScore] || 0;
    const costDiff = newCost - currentCost;
    
    if (pointsRemaining - costDiff >= 0) {
      setBaseStats(prev => ({ ...prev, [stat]: newScore }));
    }
  };

  const getFinalStat = (stat: string) => {
    let final = baseStats[stat] || 8;
    if (selectedSubrace) {
      if (selectedSubrace.bonus && typeof selectedSubrace.bonus[stat] === "number") {
        final += selectedSubrace.bonus[stat];
      }
      if (selectedSubrace.choice && flexibleAttributeSelections.includes(stat)) {
        const choiceIndex = flexibleAttributeSelections.indexOf(stat);
        final += getActiveChoiceBonuses()[choiceIndex] ?? (selectedSubrace.choice.bonus || 1);
      }
    } else if (selectedRace) {
      if (selectedRace.bonus && typeof selectedRace.bonus[stat] === "number") {
        final += selectedRace.bonus[stat];
      }
      if (selectedRace.choice && flexibleAttributeSelections.includes(stat)) {
        const choiceIndex = flexibleAttributeSelections.indexOf(stat);
        final += getActiveChoiceBonuses()[choiceIndex] ?? (selectedRace.choice.bonus || 1);
      }
    }
    return final;
  };

  const getMod = (score: number) => {
    const mod = Math.floor((score - 10) / 2);
    return mod >= 0 ? `+${mod}` : `${mod}`;
  };

  const handleMethodChange = (method: typeof genMethod) => {
    setGenMethod(method);
    if (method === "point_buy") {
      setBaseStats({ FOR: 8, DES: 8, CON: 8, INT: 8, SAB: 8, CAR: 8 });
    } else if (method === "standard_array") {
      setBaseStats({ FOR: 15, DES: 14, CON: 13, INT: 12, SAB: 10, CAR: 8 });
    } else if (method === "dice_rolling") {
      setRolledScores([]);
      setBaseStats({ FOR: 10, DES: 10, CON: 10, INT: 10, SAB: 10, CAR: 10 });
    } else if (method === "ai_recommend") {
      autoAllocateStats();
    }
  };

  const handleStandardArrayChange = (stat: string, val: number) => {
    const prevVal = baseStats[stat];
    const otherStat = Object.keys(baseStats).find(s => s !== stat && baseStats[s] === val);
    setBaseStats(prev => {
      const next = { ...prev, [stat]: val };
      if (otherStat) {
        next[otherStat] = prevVal;
      }
      return next;
    });
  };

  const rollDiceScores = () => {
    const rolls = [];
    for (let i = 0; i < 6; i++) {
      const dice = Array.from({ length: 4 }, () => Math.floor(Math.random() * 6) + 1);
      dice.sort((a, b) => b - a);
      const sum = dice[0] + dice[1] + dice[2];
      rolls.push(sum);
    }
    rolls.sort((a, b) => b - a);
    setRolledScores(rolls);
    setBaseStats({
      FOR: rolls[0],
      DES: rolls[1],
      CON: rolls[2],
      INT: rolls[3],
      SAB: rolls[4],
      CAR: rolls[5]
    });
  };

  const handleRolledScoreChange = (stat: string, val: number) => {
    const prevVal = baseStats[stat];
    const otherStat = Object.keys(baseStats).find(s => s !== stat && baseStats[s] === val);
    setBaseStats(prev => {
      const next = { ...prev, [stat]: val };
      if (otherStat) {
        next[otherStat] = prevVal;
      }
      return next;
    });
  };

  const getSpellcastingAbility = (className?: string) => {
    if (!className) return null;
    if (["Mago", "Artífice"].includes(className)) return "INT";
    if (["Clérigo", "Druida", "Patrulheiro"].includes(className)) return "SAB";
    if (["Bardo", "Feiticeiro", "Bruxo", "Paladino"].includes(className)) return "CAR";
    return null;
  };

  // AI generator
  const generateLore = async () => {
    if (!name) {
      setError("Insira o nome do herói.");
      return;
    }
    setAiGenerating(true);
    setError("");
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(await getApiAuthHeaders()) },
        body: JSON.stringify({
          messages: [{
            role: "user",
            content: `Crie um prelúdio breve e trágico de D&D para o personagem ${name}, um ${selectedRace.name} (${selectedSubrace?.name || "Sem subraça"}) ${selectedClass?.name} (${selectedSubclass?.name || "Sem arquétipo"}), antecedente ${selectedBackground.name} e alinhamento ${alignment}. 1 parágrafo poético e imersivo.`
          }]
        })
      });
      const data = await res.json();
      setAiLore(data.reply || "Os céus choraram no dia do seu nascimento.");
    } catch {
      setAiLore("Os pergaminhos arcanos permanecem em branco.");
    } finally {
      setAiGenerating(false);
    }
  };

  const generateFromConcept = async () => {
    if (!aiPrompt.trim()) return;
    setAiGenerating(true);
    try {
      const raceNames = RACES.map(r => r.name).join(", ");
      const classNames = classes.map(c => c.name).join(", ");
      const bgNames = BACKGROUNDS.map(b => b.name).join(", ");
      const alignmentNames = ALIGNMENTS.join(", ");

      const res = await fetch("/api/assistant?json=true", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(await getApiAuthHeaders()) },
        body: JSON.stringify({
          messages: [{
            role: "user",
            content: `Com base neste conceito de RPG: "${aiPrompt}". Retorne um JSON Puro contendo EXATAMENTE as seguintes chaves, escolhendo as opções que melhor combinam com o conceito:
            "race" (Escolha uma: ${raceNames}),
            "char_class" (Escolha uma: ${classNames}),
            "background" (Escolha um: ${bgNames}),
            "alignment" (Escolha um: ${alignmentNames}),
            "name" (um nome épico de dark fantasy),
            "lore" (um parágrafo poético contando o passado e motivação deste herói baseado no conceito). Retorne APENAS o objeto JSON puro sem marcação markdown.`
          }]
        })
      });
      const data = await res.json();
      
      if (!data.reply) {
        throw new Error(data.error || "A IA não retornou uma resposta válida.");
      }

      // Remove any markdown code blocks that the AI might add
      const cleanReply = data.reply.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(cleanReply);
      
      const matchedRace = RACES.find(r => r.name.toLowerCase() === parsed.race?.toLowerCase()) || RACES[0];
      const matchedClass = classes.find(c => c.name.toLowerCase() === parsed.char_class?.toLowerCase()) || classes[0];
      const matchedBg = BACKGROUNDS.find(b => b.name.toLowerCase() === parsed.background?.toLowerCase()) || BACKGROUNDS[0];
      const matchedAlignment = ALIGNMENTS.find(a => a.toLowerCase() === parsed.alignment?.toLowerCase()) || ALIGNMENTS[4];
      
      setSelectedRace(matchedRace);
      if (matchedClass) setSelectedClass(matchedClass);
      setSelectedBackground(matchedBg);
      setAlignment(matchedAlignment);
      if (parsed.name) setName(parsed.name);
      if (parsed.lore) setAiLore(parsed.lore);
      
      setStep(1);
    } catch (e: any) {
      setError(e.message || "A IA falhou em materializar o conceito. Prossiga manualmente.");
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setError("Diga ao Tomo qual é o seu nome.");
      return;
    }
    if (genMethod === "point_buy" && !validatePointBuy(baseStats)) {
      setError("No modo Compra de Pontos, os seis atributos devem ficar entre 8 e 15 e usar exatamente 27 pontos.");
      setStep(getStepIndex("stats"));
      return;
    }
    setSaving(true);
    setError("");

    try {
      const { data: authData } = await supabase.auth.getUser();
      const userId = authData?.user?.id || "mock-user-uuid-12345";

      const finalStatsObj = {
        FOR: getFinalStat("FOR"),
        DES: getFinalStat("DES"),
        CON: getFinalStat("CON"),
        INT: getFinalStat("INT"),
        SAB: getFinalStat("SAB"),
        CAR: getFinalStat("CAR")
      };

      // Traços raciais sem duplicações nem contradições entre 2014 e Multiverso
      const baseRaceTraits = RACE_DETAILS_ENRICHMENT[selectedRace?.name]?.traits || [];
      const subraceTraitNames: string[] = (selectedSubrace?.traits || []).map((t: any) => typeof t === "string" ? t : t?.name).filter(Boolean);
      const baseTraitNames: string[] = baseRaceTraits.map((t: any) => typeof t === "string" ? t : t?.name).filter(Boolean);
      const mergedTraitNames = mergeRaceAndLineageTraits(baseTraitNames, subraceTraitNames, selectedSubrace?.id);
      const rTraits = mergedTraitNames.map((tName) => {
        const foundBase = baseRaceTraits.find((bt: any) => bt?.name === tName);
        if (foundBase) return foundBase;
        const detail = getFeatureDetail(tName, "Habilidade racial.");
        return { name: tName, desc: detail?.shortDescription || detail?.fullDescription || "" };
      });

      const racialLanguages = [...baseRaceTraits, ...(selectedSubrace?.traits || [])]
        .filter((trait: any) => (typeof trait === "string" ? trait : trait?.name || "").toLowerCase().includes("idioma"))
        .map((trait: any) => typeof trait === "string" ? trait : trait.desc)
        .filter(Boolean);
      const trainedSkills = Array.from(new Set([
        ...selectedBackground.skills,
        ...fixedRacialSkills,
        ...selectedRacialSkills,
        ...selectedOverlapSkills,
        ...selectedSkills,
      ]));
      const classSavingThrows = CLASS_SAVING_THROWS[selectedClass?.name || "Guerreiro"] || [];
      const characterLanguages = Array.from(new Set(["Comum", ...(selectedBackground.languages || []), ...racialLanguages]));
      const originFeatsList = racialSkillRules.grantsOriginFeat && selectedOriginFeat ? [selectedOriginFeat] : [];

      const conScoreVal = finalStatsObj.CON;
      const conModVal = Math.floor((conScoreVal - 10) / 2);

      // HP (Dado de Vida máximo no nível 1 + CON + Anão da Colina + Linhagem Dracônica + Robusto)
      const hitDieNumber = selectedClass ? parseInt(selectedClass.hitDie.replace("d", "")) : 8;
      const bonusHpLvl1 = calculateBonusHpPerLevel({
        race: `${selectedRace.name} (${selectedSubrace?.name || "Padrão"})`,
        subrace: selectedSubrace?.name || "",
        char_class: selectedClass?.name || "Guerreiro",
        subclass: selectedSubclass?.name || "",
        feats: originFeatsList,
      });
      const hpTotal = Math.max(1, hitDieNumber + conModVal + bonusHpLvl1);

      const characterData: any = {
        user_id: userId,
        name: name,
        race: `${selectedRace.name} (${selectedSubrace?.name || "Padrão"})`,
        char_class: selectedClass?.name || "Guerreiro",
        subclass: selectedSubclass?.name || "",
        level: 1,
        max_hp: hpTotal,
        current_hp: hpTotal,
        armor_class: 10, // Temporário, calculado logo abaixo
        feats: originFeatsList,
        stats: {
          ...finalStatsObj,
          feats: originFeatsList,
          fightingStyle: selectedClass?.name === "Guerreiro" ? selectedFightingStyle : "",
          racialChoices: flexibleAttributeSelections,
          raceName: selectedRace.name,
          racialSubraceId: selectedSubrace?.id || "",
          subraceName: selectedSubrace?.name || "",
          maxHp: hpTotal,
          currentHp: hpTotal,
          hpHistory: [{ level: 1, rolled: hitDieNumber, method: "max" }],
          subclass: selectedSubclass?.name || "",
          background_feature: { name: selectedBackground.featureName, desc: selectedBackground.featureDesc },
          alignment,
          personalityTraits,
          ideals,
          bonds,
          flaws,
          appearance,
          languages: characterLanguages,
          tools: selectedBackground.tools || [],
          vehicles: selectedBackground.vehicles || [],
          proficiencies: trainedSkills,
          expertise: selectedExpertise,
          saving_throws: classSavingThrows,
          racialBonusMode: flexibleAsiMode,
        },
        skills: trainedSkills,
        proficiencies: trainedSkills,
        savingThrows: classSavingThrows,
        saving_throws: classSavingThrows,
        languages: characterLanguages,
        tools: selectedBackground.tools || [],
        vehicles: selectedBackground.vehicles || [],
        inventory: [
          ...selectedBackground.equipment.map((item: string) => ({ name: item, type: "Equipamento/Antecedente" })),
          ...getClassStarterKit(selectedClass?.name || "Guerreiro")
        ],
        spells: Array.from(new Set([
          ...selectedCantrips,
          ...selectedSpells,
          ...getFixedRacialSpells(selectedRace?.name, selectedSubrace?.id, selectedSubrace?.name)
        ])),
        image_url: imageUrl,
        lore: aiLore || `Um ${selectedRace.name} ${selectedClass?.name} trilhando a sina de ${selectedBackground.name}.`
      };

      // Cálculo de CA dinâmico e preciso seguindo as regras oficiais e o kit de inventário
      characterData.armor_class = calculateArmorClass(characterData, characterData.inventory);

      // Build features array with Fighting Style, Class features, and Racial traits
      const characterFeatures: any[] = [];
      if (selectedClass?.name === "Guerreiro" && selectedFightingStyle) {
        const fsObj = DND_FIGHTING_STYLES.find(f => f.name === selectedFightingStyle);
        characterFeatures.push({
          id: `fighting_style_${selectedFightingStyle}`,
          name: `Estilo de Combate: ${selectedFightingStyle}`,
          desc: fsObj?.desc || "Especialização marcial escolhida no nível 1."
        });
      }
      const cFeatures = getClassFeatures(selectedClass?.name || "Guerreiro");
      cFeatures.forEach(cf => {
        characterFeatures.push({
          id: `class_${cf.name}`,
          name: cf.name,
          desc: cf.shortDescription
        });
      });
      rTraits.forEach((t: any, i: number) => {
        const tName = typeof t === "string" ? t : (t.name || `Habilidade ${i+1}`);
        const tDesc = typeof t === "string" ? t : (t.desc || "");
        characterFeatures.push({
          id: `race_${i}`,
          name: tName,
          desc: tDesc
        });
      });
      characterData.features = characterFeatures;

      const normalizedData = normalizeCharacterPayload(characterData);

      const { error: insertErr } = await supabase
        .from('characters')
        .insert([normalizedData]);

      if (insertErr) throw insertErr;

      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "A evocação falhou. Os deuses do caos impediram a criação.");
    } finally {
      setSaving(false);
    }
  };

  // Filter spells dynamically
  const autoAllocateStats = () => {
    if (!selectedClass) return;
    const name = selectedClass.name;
    let target = { FOR: 8, DES: 8, CON: 8, INT: 8, SAB: 8, CAR: 8 };
    if (name === "Guerreiro" || name === "Paladino" || name === "Bárbaro") {
      target = { FOR: 15, CON: 14, DES: 14, INT: 10, SAB: 10, CAR: 8 };
    } else if (name === "Mago" || name === "Artífice" || name === "Feiticeiro" || name === "Bruxo" || name === "Bardo") {
      const isCharisma = ["Feiticeiro", "Bruxo", "Bardo"].includes(name);
      target = {
        FOR: 8,
        DES: 14,
        CON: 14,
        INT: isCharisma ? 10 : 15,
        SAB: 10,
        CAR: isCharisma ? 15 : 10
      };
    } else if (name === "Clérigo" || name === "Druida" || name === "Patrulheiro") {
      target = { FOR: 10, DES: 14, CON: 14, INT: 10, SAB: 15, CAR: 8 };
    } else if (name === "Ladino" || name === "Monge") {
      target = { FOR: 8, DES: 15, CON: 14, INT: 10, SAB: 14, CAR: 10 };
    } else {
      target = { FOR: 14, DES: 14, CON: 14, INT: 10, SAB: 10, CAR: 8 };
    }
    setBaseStats(target);
  };

  const autoSelectSkills = () => {
    if (!selectedClass) return;
    const pool = selectedClass.skillsPool || [];
    const count = selectedClass.skillsCount || 2;
    const bgSkills = selectedBackground.skills || [];
    const locked = new Set([...bgSkills, ...fixedRacialSkills]);
    const pickedClass = pool.filter((s: string) => !locked.has(s)).slice(0, count);
    setSelectedSkills(pickedClass);
    pickedClass.forEach((s: string) => locked.add(s));

    if (racialSkillRules.choiceCount > 0) {
      const pickedRacial = racialSkillRules.choicePool
        .filter((s) => !locked.has(s))
        .slice(0, racialSkillRules.choiceCount);
      setSelectedRacialSkills(pickedRacial);
      pickedRacial.forEach((s) => locked.add(s));
    }
    if (bgOverlapCount > 0) {
      const pickedOverlap = ALL_SKILLS.map((s) => s.name)
        .filter((s) => !locked.has(s))
        .slice(0, bgOverlapCount);
      setSelectedOverlapSkills(pickedOverlap);
    }
    if (selectedClass.name === "Ladino") {
      const allTrained = Array.from(locked);
      setSelectedExpertise(allTrained.slice(0, 2));
    }
  };

  const autoSelectSpells = () => {
    if (!isSpellcaster && !hasRacialCantripChoice) return;
    // O número de magias de 1º nível varia por classe (4 para Bardo,
    // 6 no grimório do Mago, ou modificador + nível para Clérigo/Druida).
    // Nunca use um limite fixo aqui: ele deixava o personagem preso nesta etapa.
    const cNames = availableCantrips.slice(0, spellSelection.cantrips).map(c => c.name_pt);
    const sNames = availableSpells.slice(0, spellSelection.spells).map(s => s.name_pt);
    setSelectedCantrips(cNames);
    setSelectedSpells(sNames);
  };



  return (
    <div className="min-h-screen bg-arcane-gradient relative overflow-x-hidden flex flex-col font-sans">
      <div className="absolute inset-0 bg-rune-pattern opacity-[0.02] pointer-events-none" />

      {/* Glow ambient background */}
      <div className="absolute top-0 left-1/3 w-[600px] h-[600px] rounded-full pointer-events-none animate-pulse-glow"
        style={{ background: "radial-gradient(circle, rgba(124,58,237,0.08), transparent 70%)", filter: "blur(70px)" }} />
      <div className="absolute bottom-0 right-1/3 w-[450px] h-[450px] rounded-full pointer-events-none animate-pulse-glow"
        style={{ background: "radial-gradient(circle, rgba(201,168,76,0.06), transparent 70%)", filter: "blur(60px)", animationDelay: "2s" }} />

      {/* Header Stepper */}
      <header className="relative z-10 sticky top-0 backdrop-blur-xl border-b border-primary/20 bg-[#07070b]/90">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-3">
            <button onClick={() => router.push("/dashboard")} className="flex items-center gap-2 text-xs text-[#8a8a93] hover:text-primary transition-colors group">
              <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Retornar ao Tomo
            </button>
            <span className="font-heading font-black text-shimmer text-lg tracking-widest uppercase">CONJURAÇÃO DE HERÓI</span>
            <div className="flex items-center gap-4">
              <button
                onClick={toggleMusic}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all border uppercase tracking-wider ${isMusicPlaying ? 'bg-primary/10 text-primary border-primary/40 shadow-[0_0_15px_rgba(201,168,76,0.2)]' : 'bg-white/5 hover:bg-white/10 text-gray-400 hover:text-primary border-white/5'}`}
                title={isMusicPlaying ? "Pausar música épica" : "Tocar música épica"}
              >
                {isMusicPlaying ? <Volume2 className="w-3 h-3 text-primary animate-pulse" /> : <VolumeX className="w-3 h-3 text-gray-500" />}
                Som
              </button>
              <span className="text-xs text-[#c9a84c] font-heading font-bold">{step + 1} de {wizardSteps.length}</span>
            </div>
          </div>

          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-700 bg-gradient-to-r from-[#9c8033] to-[#c9a84c]"
              style={{ width: `${progress}%` }} />
          </div>

          {/* Desktop Stepper */}
          <div className="hidden md:flex justify-between mt-3 overflow-x-auto gap-2">
            {wizardSteps.map((s, i) => (
              <button key={s.id} onClick={() => i <= step && setStep(i)}
                className={`flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-wider transition-colors ${i <= step ? "text-[#c9a84c] cursor-pointer" : "text-[#8a8a93]/30 cursor-default"}`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all ${i < step ? "bg-primary border-primary text-black" : i === step ? "border-primary text-primary" : "border-zinc-800 text-[#8a8a93]/30"}`}>
                  {i < step ? <Check className="w-3.5 h-3.5 font-black" /> : s.icon}
                </span>
                <span className="hidden lg:block">{s.label}</span>
              </button>
            ))}
          </div>

          {/* Mobile Stepper */}
          <div className="flex md:hidden flex-col items-center gap-1 mt-2 text-center">
            <span className="text-[10px] uppercase tracking-widest text-[#c9a84c] font-heading font-black">
              Etapa {step + 1} de {wizardSteps.length}
            </span>
            <span className="text-sm font-heading font-black text-white uppercase tracking-wider">
              {wizardSteps[step]?.label}
            </span>
          </div>
        </div>
      </header>

      {/* Main Wizard Area */}
      <div className="flex-1 flex flex-col justify-start py-8 sm:py-10 pb-28 md:pb-10 relative z-10 px-4 sm:px-6 max-w-6xl mx-auto w-full">

        {/* ── STEP 0: RACES & SUBRACES ── */}
        {step === getStepIndex("race") && (
          <div className="space-y-6 animate-slide-up">
            <div className="border-b border-[#c9a84c]/20 pb-3 text-left">
              <h2 className="text-3xl font-heading font-black text-[#c9a84c] uppercase tracking-wider">Linhagem Ancestral (Raça)</h2>
              <p className="text-[#8a8a93] text-xs mt-1">Seu sangue dita seus atributos físicos primordiais e talentos inatos de subraça.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[minmax(250px,0.8fr)_minmax(0,2.2fr)] gap-5 items-start md:h-[clamp(560px,68vh,760px)]">
              <aside className="rounded-2xl border border-white/10 bg-[#0b0d14]/90 overflow-hidden md:h-full md:flex md:flex-col shadow-[0_15px_40px_rgba(0,0,0,0.45)]">
                <div className="p-3.5 border-b border-white/10 bg-black/30 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-heading font-bold text-primary uppercase tracking-[0.16em] text-left">Povos disponíveis</p>
                      <p className="text-[10px] text-[#8a8a93] mt-0.5">{RACES.length} linhagens para explorar</p>
                    </div>
                    <span className="text-[10px] text-[#e8dfc0] bg-white/5 border border-white/10 rounded-full px-2.5 py-1">
                      {filteredRaces.length}
                    </span>
                  </div>
                  <div className="relative">
                    <label htmlFor="race-search" className="sr-only">Buscar raça</label>
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#8a8a93] pointer-events-none" />
                    <Input
                      id="race-search"
                      value={raceQuery}
                      onChange={(event) => setRaceQuery(event.target.value)}
                      placeholder="Buscar por nome ou descrição"
                      className="h-10 pl-9 pr-9 bg-[#07070b]/80 border-white/10 text-xs placeholder:text-[#686873] focus-visible:ring-primary"
                    />
                    {raceQuery && (
                      <button
                        type="button"
                        onClick={() => setRaceQuery("")}
                        aria-label="Limpar busca de raça"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#8a8a93] hover:text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5 p-2.5 md:flex-1 md:min-h-0 md:overflow-y-auto custom-scrollbar" role="listbox" aria-label="Raças disponíveis">
                  {filteredRaces.map(race => (
                    <button
                      type="button"
                      role="option"
                      key={race.id}
                      onClick={() => {
                        setSelectedRace(race);
                        setActiveMobileDetail("race");
                      }}
                      aria-selected={selectedRace.id === race.id}
                      className={`w-full min-h-12 px-3 py-2.5 rounded-xl border transition-all cursor-pointer text-left flex gap-3 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        selectedRace.id === race.id
                          ? "bg-gradient-to-r from-[#261735] to-[#171420] border-primary/80 shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
                          : "bg-white/[0.025] border-white/[0.07] hover:bg-white/[0.055] hover:border-white/15"
                      }`}
                    >
                      <span className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-[10px] font-black tracking-wider border ${
                        selectedRace.id === race.id
                          ? "bg-primary/15 border-primary/30"
                          : "bg-black/30 border-white/5"
                      }`}>
                        {normalizeString(race.name).slice(0, 2).toUpperCase()}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="font-heading font-bold text-xs text-[#f0e8cf] uppercase tracking-wide block truncate">{race.name}</span>
                        <span className="text-[9px] text-[#777784] block truncate mt-0.5">{race.desc}</span>
                      </span>
                      {selectedRace.id === race.id ? (
                        <Check className="w-4 h-4 text-primary shrink-0" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-[#686873] shrink-0" />
                      )}
                    </button>
                  ))}
                  {filteredRaces.length === 0 && (
                    <div className="py-12 px-4 text-center">
                      <Search className="w-5 h-5 text-[#686873] mx-auto mb-2" />
                      <p className="text-xs text-[#a0a0aa]">Nenhuma raça encontrada.</p>
                      <button type="button" onClick={() => setRaceQuery("")} className="text-[10px] text-primary mt-2 hover:text-white">
                        Limpar busca
                      </button>
                    </div>
                  )}
                </div>
              </aside>

              {/* Right Selection details & Subraces (desktop only) */}
              <section aria-label={`Detalhes de ${selectedRace.name}`} className="hidden md:flex h-full min-h-0 bg-[#0f0f18]/92 border border-[#c9a84c]/20 rounded-2xl overflow-hidden flex-col shadow-[0_15px_40px_rgba(0,0,0,0.65)] animate-in fade-in zoom-in-95 duration-200">
                <div ref={raceDetailsScrollRef} className="flex-1 min-h-0 overflow-y-auto custom-scrollbar">
                  {renderRaceDetailsContent()}
                </div>
                <div className="p-3.5 bg-[#09090e]/95 border-t border-white/10 flex items-center justify-between gap-4 shrink-0">
                  <div className="min-w-0">
                    <span className="text-[9px] text-[#777784] uppercase tracking-widest block">Selecionado</span>
                    <span className="text-xs text-[#e8dfc0] font-bold truncate block">
                      {selectedRace.name}{selectedSubrace?.name ? ` · ${selectedSubrace.name}` : ""}
                    </span>
                    {validationMsg && (
                      <span className="text-[10px] text-amber-400 font-medium block mt-0.5">{validationMsg}</span>
                    )}
                  </div>
                  <Button onClick={() => tryAdvanceTo("class")} className="btn-gold text-xs px-6 py-5 rounded-xl font-bold flex items-center gap-1.5">
                    Prosseguir para Classe <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </section>
            </div>
          </div>
        )}

        {/* ── STEP 1: CLASSES & SUBCLASSES ── */}
        {step === getStepIndex("class") && (
          <div className="space-y-6 animate-slide-up">
            <div className="border-b border-[#c9a84c]/20 pb-3 text-left">
              <h2 className="text-3xl font-heading font-black text-[#c9a84c] uppercase tracking-wider">Caminho do Herói (Classe)</h2>
              <p className="text-[#8a8a93] text-xs mt-1">Sua classe dita seu estilo de combate, magias e atributos principais.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[minmax(250px,0.8fr)_minmax(0,2.2fr)] gap-5 items-start md:h-[clamp(560px,68vh,760px)]">
              {/* Classes list */}
              <div className="space-y-2 md:h-full md:min-h-0 md:overflow-y-auto custom-scrollbar rounded-2xl border border-white/10 bg-[#0b0d14]/90 p-2.5 shadow-[0_15px_40px_rgba(0,0,0,0.45)]">
                <div className="sticky top-0 z-10 bg-[#0b0d14]/95 backdrop-blur-md px-1 py-2 border-b border-white/10 mb-2">
                  <p className="text-[10px] font-heading font-bold text-primary uppercase tracking-[0.16em] text-left">Classes principais</p>
                  <p className="text-[10px] text-[#777784] mt-0.5">Escolha seu papel no grupo</p>
                </div>
                {classes.map(cls => (
                  <button
                    type="button"
                    key={cls.id}
                    onClick={() => {
                      setSelectedClass(cls);
                      setActiveMobileDetail("class");
                    }}
                    aria-pressed={selectedClass?.id === cls.id}
                    className={`w-full min-h-12 px-3 py-2.5 rounded-xl border transition-all cursor-pointer text-left flex justify-between items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      selectedClass?.id === cls.id
                        ? "bg-gradient-to-r from-[#261735] to-[#171420] border-primary/80 shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
                        : "bg-white/[0.025] border-white/[0.07] hover:bg-white/[0.055] hover:border-white/15"
                    }`}
                  >
                    <span className="font-heading font-bold text-sm text-[#e8dfc0] uppercase tracking-wide">{cls.name}</span>
                    <ChevronRight className="w-4 h-4 text-primary md:hidden" />
                  </button>
                ))}
              </div>

              {/* Subclass/Class details (desktop only) */}
              <div className="hidden md:flex h-full min-h-0 bg-[#0f0f18]/92 border border-[#c9a84c]/20 rounded-2xl overflow-hidden flex-col shadow-[0_15px_40px_rgba(0,0,0,0.65)] animate-in fade-in zoom-in-95 duration-200">
                <div ref={classDetailsScrollRef} className="flex-1 min-h-0 overflow-y-auto custom-scrollbar">
                  {renderClassDetailsContent()}
                </div>

                {/* Sticky Action Footer */}
                <div className="p-4 bg-black/60 border-t border-white/5 flex justify-between items-center gap-4 shrink-0">
                  <button onClick={() => setStep(getStepIndex("race"))} className="text-xs text-[#8a8a93] hover:text-white transition-colors">
                    Voltar
                  </button>
                  <div className="flex flex-col items-end gap-1">
                    {validationMsg && (
                      <span className="text-[10px] text-amber-400 font-medium text-right">{validationMsg}</span>
                    )}
                    <Button onClick={() => tryAdvanceTo("background")} className="btn-gold text-xs px-6 py-5 rounded-xl font-bold flex items-center gap-1.5">
                      Escolher Antecedente <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 2: BACKGROUNDS ── */}
        {step === getStepIndex("background") && (
          <div className="space-y-6 animate-slide-up">
            <div className="border-b border-[#c9a84c]/20 pb-3 text-left">
              <h2 className="text-3xl font-heading font-black text-[#c9a84c] uppercase tracking-wider">Origem Pessoal (Antecedente)</h2>
              <p className="text-[#8a8a93] text-xs mt-1">Sua história antes de se tornar um aventureiro dita suas perícias fundamentais.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[minmax(250px,0.8fr)_minmax(0,2.2fr)] gap-5 items-start md:h-[clamp(560px,68vh,760px)]">
              <div className="space-y-2 md:h-full md:min-h-0 md:overflow-y-auto custom-scrollbar rounded-2xl border border-white/10 bg-[#0b0d14]/90 p-2.5 shadow-[0_15px_40px_rgba(0,0,0,0.45)]">
                <div className="sticky top-0 z-10 bg-[#0b0d14]/95 backdrop-blur-md px-1 py-2 border-b border-white/10 mb-2">
                  <p className="text-[10px] font-heading font-bold text-primary uppercase tracking-[0.16em] text-left">Antecedentes</p>
                  <p className="text-[10px] text-[#777784] mt-0.5">Defina sua vida antes da aventura</p>
                </div>
                {BACKGROUNDS.map(bg => (
                  <button
                    type="button"
                    key={bg.id}
                    onClick={() => {
                      setSelectedBackground(bg);
                      setActiveMobileDetail("background");
                    }}
                    aria-pressed={selectedBackground.id === bg.id}
                    className={`w-full min-h-12 px-3 py-2.5 rounded-xl border transition-all cursor-pointer text-left flex justify-between items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      selectedBackground.id === bg.id
                        ? "bg-gradient-to-r from-[#261735] to-[#171420] border-primary/80 shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
                        : "bg-white/[0.025] border-white/[0.07] hover:bg-white/[0.055] hover:border-white/15"
                    }`}
                  >
                    <span className="font-heading font-bold text-sm text-[#e8dfc0] uppercase tracking-wide">{bg.name}</span>
                    <ChevronRight className="w-4 h-4 text-primary md:hidden" />
                  </button>
                ))}
              </div>

              {/* Background details (desktop only) */}
              <div className="hidden md:flex h-full min-h-0 bg-[#0f0f18]/92 border border-[#c9a84c]/20 rounded-2xl overflow-hidden flex-col shadow-[0_15px_40px_rgba(0,0,0,0.65)] animate-in fade-in zoom-in-95 duration-200">
                <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar">
                  {renderBackgroundDetailsContent()}
                </div>
                {/* Sticky Action Footer */}
                <div className="p-4 bg-black/60 border-t border-white/5 flex justify-between items-center shrink-0">
                  <button onClick={() => setStep(getStepIndex("class"))} className="text-xs text-[#8a8a93] hover:text-white transition-colors">Voltar</button>
                  <Button onClick={() => setStep(getStepIndex("stats"))} className="btn-gold text-xs px-6 py-5 rounded-xl font-bold flex items-center gap-1.5">
                    Ajustar Atributos <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 3: ABILITY SCORES (POINT BUY & ALTERNATIVES) ── */}
        {step === getStepIndex("stats") && (() => {
          // Math & Projections variables
          const conScoreVal = getFinalStat("CON");
          const conModVal = Math.floor((conScoreVal - 10) / 2);
          const desScoreVal = getFinalStat("DES");
          const desModVal = Math.floor((desScoreVal - 10) / 2);
          const forScoreVal = getFinalStat("FOR");
          const forModVal = Math.floor((forScoreVal - 10) / 2);
          const intScoreVal = getFinalStat("INT");
          const intModVal = Math.floor((intScoreVal - 10) / 2);
          const sabScoreVal = getFinalStat("SAB");
          const sabModVal = Math.floor((sabScoreVal - 10) / 2);
          const carScoreVal = getFinalStat("CAR");
          const carModVal = Math.floor((carScoreVal - 10) / 2);

          // CA & HP (Calculados seguindo as mesmas regras oficiais do motor)
          const finalStatsObj = {
            FOR: forScoreVal,
            DES: desScoreVal,
            CON: conScoreVal,
            INT: intScoreVal,
            SAB: sabScoreVal,
            CAR: carScoreVal,
            fightingStyle: selectedClass?.name === "Guerreiro" ? selectedFightingStyle : "",
          };
          const dummyCharacter = {
            race: `${selectedRace.name} (${selectedSubrace?.name || "Padrão"})`,
            subrace: selectedSubrace?.name || "",
            char_class: selectedClass?.name || "Guerreiro",
            subclass: selectedSubclass?.name || "",
            fighting_style: selectedClass?.name === "Guerreiro" ? selectedFightingStyle : "",
            feats: racialSkillRules.grantsOriginFeat && selectedOriginFeat ? [selectedOriginFeat] : [],
            level: 1,
            stats: finalStatsObj,
          };
          const hitDieNumber = selectedClass ? parseInt(selectedClass.hitDie.replace("d", "")) : 8;
          const hpTotal = Math.max(1, hitDieNumber + conModVal + calculateBonusHpPerLevel(dummyCharacter));
          const dummyInventory = [
            ...selectedBackground.equipment.map((item: string) => ({ name: item, type: "Equipamento/Antecedente" })),
            ...getClassStarterKit(selectedClass?.name || "Guerreiro")
          ];
          const caTotal = calculateArmorClass(dummyCharacter, dummyInventory);
          const initTotal = calculateInitiative(dummyCharacter);

          let caExplanation = "Cálculo Dinâmico (Kit Inicial)";
          if (selectedRace?.name === "Tortle") {
            caExplanation = "Casca Natural Tortle (Fixo 17 + Escudo se equipado)";
          } else if (selectedRace?.name === "Loxodon") {
            caExplanation = "Armadura Natural Loxodon (12 + CON)";
          } else if (selectedRace?.name === "Thri-kreen") {
            caExplanation = "Carapaça Camaleônica Thri-kreen (13 + DES)";
          } else if (selectedClass?.name === "Feiticeiro" && normalizeString(selectedSubclass?.name).includes("dracon")) {
            caExplanation = "Resiliência Dracônica: 13 + DES";
          } else if (selectedClass?.name === "Bárbaro") {
            caExplanation = "Defesa Sem Armadura: 10 + DES + CON";
          } else if (selectedClass?.name === "Monge") {
            caExplanation = "Defesa Sem Armadura: 10 + DES + SAB";
          } else if (dummyInventory.some(i => i.type === "Armadura" && i.equipped)) {
            const eqArm = dummyInventory.find(i => i.type === "Armadura" && i.equipped);
            caExplanation = `Armadura Equipada: ${eqArm?.name}`;
          }

          // Spellcasting properties
          const spellClassAbility = getSpellcastingAbility(selectedClass?.name);
          let spellcastingMod = 0;
          if (spellClassAbility === "INT") spellcastingMod = intModVal;
          else if (spellClassAbility === "SAB") spellcastingMod = sabModVal;
          else if (spellClassAbility === "CAR") spellcastingMod = carModVal;

          const showSpellcasting = !!spellClassAbility;
          const spellSaveDC = 10 + spellcastingMod;
          const spellAttackBonus = 2 + spellcastingMod;

          // Melee & Ranged Attack
          const hasArcheryStyle = selectedClass?.name === "Guerreiro" && normalizeString(selectedFightingStyle).includes("arquearia");
          const meleeAttackBonus = 2 + forModVal;
          const rangedAttackBonus = 2 + desModVal + (hasArcheryStyle ? 2 : 0);

          return (
            <div className="space-y-6 animate-slide-up">
              <div className="border-b border-[#c9a84c]/20 pb-3 flex flex-col sm:flex-row justify-between sm:items-end gap-3 text-left">
                <div>
                  <h2 className="text-3xl font-heading font-black text-[#c9a84c] uppercase tracking-wider">Atributos e Poder</h2>
                  <p className="text-[#8a8a93] text-xs mt-1">Determine a capacidade bruta física e mental do seu herói.</p>
                </div>
                {genMethod === "point_buy" && (
                  <div className="bg-[#1a1025] border border-primary/30 rounded-xl px-4 py-2 text-right shrink-0">
                    <span className="block text-[9px] text-[#8a8a93] uppercase font-bold tracking-widest">Pontos Restantes</span>
                    <span className="text-2xl font-heading font-black text-primary">{pointsRemaining}</span>
                  </div>
                )}
              </div>

              {/* Method tabs */}
              <div className="flex gap-2 p-1 bg-black/40 border border-white/5 rounded-xl mb-4 overflow-x-auto">
                {[
                  { id: "point_buy", label: "Point Buy" },
                  { id: "standard_array", label: "Standard Array" },
                  { id: "dice_rolling", label: "Rolar Dados" },
                  { id: "ai_recommend", label: "Otimizar Spread" }
                ].map(m => (
                  <button
                    key={m.id}
                    onClick={() => handleMethodChange(m.id as any)}
                    className={`flex-1 min-w-[110px] py-2 px-3 rounded-lg text-[10px] font-bold font-heading uppercase transition-all cursor-pointer ${
                      genMethod === m.id 
                        ? "bg-primary text-black shadow-lg shadow-primary/20" 
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Mobile Compact Combat Projections */}
              <div className="flex md:hidden items-center justify-around p-3 bg-[#0f0f18]/90 border border-primary/20 rounded-xl text-center text-xs font-heading font-black uppercase text-white tracking-wide">
                <div>
                  <span className="text-[9px] text-[#8a8a93] font-sans font-bold block leading-none mb-1">HP Máximo</span>
                  <span className="text-emerald-400">{hpTotal}</span>
                </div>
                <div className="w-px h-6 bg-white/10" />
                <div>
                  <span className="text-[9px] text-[#8a8a93] font-sans font-bold block leading-none mb-1">Classe Armadura</span>
                  <span className="text-sky-400">{caTotal}</span>
                </div>
                <div className="w-px h-6 bg-white/10" />
                <div>
                  <span className="text-[9px] text-[#8a8a93] font-sans font-bold block leading-none mb-1">Iniciativa</span>
                  <span className="text-yellow-500">{desModVal >= 0 ? `+${desModVal}` : desModVal}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Left Method Control Panel */}
                <div className="md:col-span-2 bg-[#0f0f18]/80 border border-primary/20 rounded-2xl p-6 space-y-4">
                  
                  {/* Standard Array Description */}
                  {genMethod === "standard_array" && (
                    <div className="p-3 bg-primary/5 border border-primary/10 rounded-xl text-[10px] text-[#8a8a93] leading-relaxed text-left">
                      Distribua os valores pré-definidos: <strong className="text-white">15, 14, 13, 12, 10, 8</strong> entre seus atributos. Selecionar um valor que já está em uso irá trocá-los de posição automaticamente.
                    </div>
                  )}

                  {/* Dice Rolling Panel */}
                  {genMethod === "dice_rolling" && (
                    <div className="p-4 bg-[#1a1025]/30 border border-purple-900/30 rounded-xl space-y-3 text-left">
                      <div className="flex justify-between items-center flex-wrap gap-2">
                        <div>
                          <p className="font-heading text-xs font-bold text-white uppercase">Sorte dos Dados (4d6 drop lowest)</p>
                          <p className="text-[9px] text-[#8a8a93]">Rola 4 dados de 6 faces, descartando o menor e somando os 3 maiores.</p>
                        </div>
                        <Button onClick={rollDiceScores} className="btn-gold text-[10px] h-8 px-4 font-bold shrink-0">
                          Rolar 6 Atributos
                        </Button>
                      </div>
                      {rolledScores.length > 0 && (
                        <div className="flex gap-2 justify-center flex-wrap bg-black/40 p-2.5 rounded-lg border border-white/5">
                          {rolledScores.map((score, i) => (
                            <span key={i} className="text-xs font-heading font-black text-primary px-3 py-1 bg-primary/5 border border-primary/20 rounded-md">
                              {score}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* AI Recommendation details */}
                  {genMethod === "ai_recommend" && (
                    <div className="p-4 bg-purple-950/10 border border-purple-900/20 rounded-xl space-y-2 text-left">
                      <p className="font-heading text-xs font-bold text-[#e8dfc0] uppercase">Recomendação da IA para {selectedClass?.name}</p>
                      <p className="text-[10px] text-[#8a8a93] leading-relaxed">
                        Spread otimizado focado no atributo principal da sua vocação (<strong className="text-white">{selectedClass?.primaryStat}</strong>). O Mestre Conjurador definiu uma distribuição balanceada visando sobrevivência (CON) e o potencial máximo de ataque.
                      </p>
                      <Button onClick={autoAllocateStats} variant="outline" className="h-7 text-[9px] border-primary/20 text-primary">
                        Aplicar Distribuição Otimizada
                      </Button>
                    </div>
                  )}

                  {/* Flexible Racial Bonus Selection Box */}
                  {renderFlexibleBonusSelectionBox()}

                  {/* Attributes Grid List */}
                  <div className="space-y-2">
                    {Object.keys(baseStats).map(stat => {
                      const finalScore = getFinalStat(stat);
                      const baseVal = baseStats[stat];
                      const racialBonus = finalScore - baseVal;
                      
                      const currentCost = POINT_BUY_COSTS[baseVal] || 0;
                      const nextCost = POINT_BUY_COSTS[baseVal + 1] || 0;
                      const costToIncrease = nextCost - currentCost;
                      
                      return (
                        <div key={stat} className="flex items-center justify-between p-3 rounded-xl border border-white/5 bg-[#07070b]/60 gap-3">
                          <div className="w-28 shrink-0 text-left">
                            <span className="block text-xs font-bold text-white font-heading uppercase">{stat}</span>
                            <span className="text-[9px] text-[#8a8a93]">Base: {baseVal} {racialBonus > 0 && `(+${racialBonus} Raça)`}</span>
                          </div>

                          {/* Modifier display */}
                          <div className="w-12 text-center bg-[#1a1a2e] border border-primary/10 rounded-lg py-1">
                            <span className="text-xs font-heading font-black text-primary block">{getMod(finalScore)}</span>
                            <span className="text-[7px] text-[#8a8a93] uppercase tracking-widest">Mod</span>
                          </div>

                          {/* Controls based on method */}
                          <div className="flex-1 flex justify-end items-center gap-3">
                            
                            {/* Point Buy Controls */}
                            {genMethod === "point_buy" && (
                              <div className="flex items-center gap-2.5">
                                <span className="hidden sm:inline text-[9px] text-[#8a8a93] font-mono">Custo: {POINT_BUY_COSTS[baseVal]} pt</span>
                                <button
                                  type="button"
                                  disabled={baseVal <= 8}
                                  onClick={() => handleStatChange(stat, -1)}
                                  aria-label={`Diminuir ${stat}`}
                                  className="w-10 h-10 md:w-7 md:h-7 rounded-lg bg-zinc-800 text-white font-bold hover:bg-zinc-700 disabled:opacity-30 flex items-center justify-center cursor-pointer text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:outline-none"
                                >
                                  -
                                </button>
                                <span className="font-heading font-black text-sm text-white w-5 text-center">{finalScore}</span>
                                <button
                                  type="button"
                                  disabled={baseVal >= 15 || pointsRemaining < costToIncrease}
                                  onClick={() => handleStatChange(stat, 1)}
                                  aria-label={`Aumentar ${stat}`}
                                  className="w-10 h-10 md:w-7 md:h-7 rounded-lg bg-zinc-800 text-white font-bold hover:bg-zinc-700 disabled:opacity-30 flex items-center justify-center cursor-pointer text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:outline-none"
                                >
                                  +
                                </button>
                              </div>
                            )}

                            {/* Standard Array Dropdown */}
                            {genMethod === "standard_array" && (
                              <select
                                value={baseVal}
                                onChange={e => handleStandardArrayChange(stat, parseInt(e.target.value))}
                                className="bg-black/50 border border-[#c9a84c]/20 text-white rounded-lg px-2 py-1.5 text-xs font-heading font-bold outline-none"
                              >
                                {[15, 14, 13, 12, 10, 8].map(v => (
                                  <option key={v} value={v}>{v}</option>
                                ))}
                              </select>
                            )}

                            {/* Dice Rolling Dropdown */}
                            {genMethod === "dice_rolling" && (
                              rolledScores.length > 0 ? (
                                <select
                                  value={baseVal}
                                  onChange={e => handleRolledScoreChange(stat, parseInt(e.target.value))}
                                  className="bg-black/50 border border-[#c9a84c]/20 text-white rounded-lg px-2 py-1.5 text-xs font-heading font-bold outline-none"
                                >
                                  {rolledScores.map((v, i) => (
                                    <option key={i} value={v}>{v}</option>
                                  ))}
                                </select>
                              ) : (
                                <span className="text-[10px] text-zinc-600">Aguardando rolagens</span>
                              )
                            )}

                            {/* AI spread display (locked) */}
                            {genMethod === "ai_recommend" && (
                              <span className="font-heading font-black text-sm text-[#c9a84c] bg-[#c9a84c]/5 border border-[#c9a84c]/15 px-3 py-1 rounded-lg">
                                {finalScore}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Combat Projections Panel */}
                <div className="md:col-span-1 space-y-4">
                  <div className="bg-[#0f0f18]/80 border border-primary/20 rounded-2xl p-5 space-y-4">
                    <p className="text-[10px] font-heading font-bold text-[#c9a84c] uppercase tracking-widest border-b border-white/5 pb-2 text-left">Projeções de Combate</p>
                    
                    <div className="space-y-3">
                      {/* HP */}
                      <div className="flex justify-between items-center text-left">
                        <div>
                          <span className="text-[11px] text-[#8a8a93] block">Vida Máxima (HP)</span>
                          <span className="text-[8px] text-zinc-500 font-serif">Dado {selectedClass?.hitDie} + CON ({conModVal >= 0 ? `+${conModVal}` : conModVal})</span>
                        </div>
                        <span className="font-heading font-black text-base text-emerald-400">{hpTotal}</span>
                      </div>

                      {/* CA */}
                      <div className="flex justify-between items-center pt-2 border-t border-white/5 text-left">
                        <div>
                          <span className="text-[11px] text-[#8a8a93] block">Classe de Armadura (CA)</span>
                          <span className="text-[8px] text-zinc-500 font-serif">{caExplanation}</span>
                        </div>
                        <span className="font-heading font-black text-base text-sky-400">{caTotal}</span>
                      </div>

                      {/* Iniciativa */}
                      <div className="flex justify-between items-center pt-2 border-t border-white/5 text-left">
                        <div>
                          <span className="text-[11px] text-[#8a8a93] block">Iniciativa</span>
                          <span className="text-[8px] text-zinc-500 font-serif">DES + Talentos/Linhagem</span>
                        </div>
                        <span className="font-heading font-black text-base text-yellow-500">
                          {initTotal >= 0 ? `+${initTotal}` : initTotal}
                        </span>
                      </div>

                      {/* Melee & Ranged attack */}
                      <div className="flex justify-between items-center pt-2 border-t border-white/5 text-left">
                        <div>
                          <span className="text-[11px] text-[#8a8a93] block">Ataque Corpo a Corpo</span>
                          <span className="text-[8px] text-zinc-500 font-serif">Prof. (+2) + FOR ({forModVal >= 0 ? `+${forModVal}` : forModVal})</span>
                        </div>
                        <span className="font-heading font-black text-sm text-white">
                          +{meleeAttackBonus}
                        </span>
                      </div>

                      <div className="flex justify-between items-center pt-2 border-t border-white/5 text-left">
                        <div>
                          <span className="text-[11px] text-[#8a8a93] block">Ataque à Distância</span>
                          <span className="text-[8px] text-zinc-500 font-serif">Prof. (+2) + DES ({desModVal >= 0 ? `+${desModVal}` : desModVal})</span>
                        </div>
                        <span className="font-heading font-black text-sm text-white">
                          +{rangedAttackBonus}
                        </span>
                      </div>

                      {/* Spellcasting */}
                      {showSpellcasting ? (
                        <>
                          <div className="flex justify-between items-center pt-2 border-t border-white/5 text-left">
                            <div>
                              <span className="text-[11px] text-[#8a8a93] block">CD de Magia</span>
                              <span className="text-[8px] text-zinc-500 font-serif">8 + Prof (+2) + {spellClassAbility} ({spellcastingMod >= 0 ? `+${spellcastingMod}` : spellcastingMod})</span>
                            </div>
                            <span className="font-heading font-black text-base text-purple-400">{spellSaveDC}</span>
                          </div>
                          <div className="flex justify-between items-center pt-2 border-t border-white/5 text-left">
                            <div>
                              <span className="text-[11px] text-[#8a8a93] block">Bônus de Ataque Mágico</span>
                              <span className="text-[8px] text-zinc-500 font-serif">Prof. (+2) + {spellClassAbility} ({spellcastingMod >= 0 ? `+${spellcastingMod}` : spellcastingMod})</span>
                            </div>
                            <span className="font-heading font-black text-sm text-purple-400">+{spellAttackBonus}</span>
                          </div>
                        </>
                      ) : (
                        <div className="pt-2 border-t border-white/5 text-center py-2 bg-black/10 rounded">
                          <span className="text-[9px] text-zinc-600 block uppercase font-bold tracking-widest">Sem Conjurador</span>
                          <span className="text-[8px] text-zinc-700">Esta classe não conjura magias no Nv. 1</span>
                        </div>
                      )}

                    </div>

                    <div className="flex justify-between items-center pt-2">
                      <button onClick={() => setStep(getStepIndex("background"))} className="text-xs text-[#8a8a93] hover:text-white transition-colors">Voltar</button>
                      <Button onClick={() => tryAdvanceTo("skills")} className="btn-gold text-xs px-6 py-4 font-bold rounded-xl flex items-center gap-1.5">
                        Definir Perícias <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          );
        })()}

        {/* ── STEP 4: PERÍCIAS (SKILLS) ── */}
        {step === getStepIndex("skills") && (
          <div className="space-y-6 animate-slide-up">
            <div className="border-b border-[#c9a84c]/20 pb-3 flex justify-between items-end">
              <div>
                <h2 className="text-3xl font-heading font-black text-[#c9a84c] uppercase tracking-wider">Perícias e Proficiências</h2>
                <p className="text-[#8a8a93] text-xs mt-1">Sua classe permite que você escolha {selectedClass?.skillsCount || 2} perícias da lista abaixo.</p>
                <Button 
                  onClick={autoSelectSkills} 
                  variant="outline" 
                  className="border-purple-500/30 text-purple-300 hover:bg-purple-950/20 text-[10px] font-bold font-heading flex items-center gap-1.5 h-7 mt-2"
                >
                  <Sparkles className="w-3 h-3 animate-pulse" /> Otimizar com IA
                </Button>
              </div>
              <div className="bg-[#1a1025] border border-primary/30 rounded-xl px-4 py-2">
                <span className="block text-[9px] text-[#8a8a93] uppercase font-bold tracking-widest">Restantes</span>
                <span className="text-lg font-heading font-black text-primary text-center">
                  {selectedClass ? (selectedClass.skillsCount - selectedSkills.length) : 0}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 bg-[#0f0f18]/80 border border-primary/20 rounded-2xl p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedClass?.skillsPool.map((skillName: string) => {
                    const isSelected = selectedSkills.includes(skillName);
                    const isFromBg = selectedBackground.skills.includes(skillName);
                    const isFromFixedRace = fixedRacialSkills.includes(skillName);
                    const isLockedByOther = isFromBg || isFromFixedRace || selectedRacialSkills.includes(skillName) || selectedOverlapSkills.includes(skillName);
                    const skillInfo = ALL_SKILLS.find(s => s.name === skillName);
                    
                    return (
                      <div
                        key={skillName}
                        onClick={() => {
                          if (isLockedByOther) return;
                          if (isSelected) {
                            setSelectedSkills(prev => prev.filter(s => s !== skillName));
                            setSelectedExpertise(prev => prev.filter(s => s !== skillName));
                          } else if (selectedSkills.length < selectedClass.skillsCount) {
                            setSelectedSkills(prev => [...prev, skillName]);
                          }
                        }}
                        className={`p-3 rounded-xl border text-left flex justify-between items-center ${
                          isLockedByOther 
                            ? "bg-zinc-900/40 border-zinc-800 opacity-60 cursor-not-allowed" 
                            : isSelected
                              ? "bg-[#18182b] border-[#c9a84c] cursor-pointer"
                              : "bg-[#07070b] border-zinc-900 hover:border-zinc-800 cursor-pointer"
                        }`}
                      >
                        <div>
                          <span className="block text-xs font-bold text-white uppercase">{skillName}</span>
                          <span className="text-[9px] text-[#8a8a93] uppercase">Mod: {skillInfo?.attr}</span>
                        </div>
                        {isFromBg ? (
                          <span className="text-[9px] bg-primary/20 border border-primary/30 text-primary px-1.5 py-0.5 rounded">Antecedente</span>
                        ) : isFromFixedRace || selectedRacialSkills.includes(skillName) ? (
                          <span className="text-[9px] bg-purple-500/20 border border-purple-500/30 text-purple-300 px-1.5 py-0.5 rounded">Raça</span>
                        ) : selectedOverlapSkills.includes(skillName) ? (
                          <span className="text-[9px] bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 px-1.5 py-0.5 rounded">Substituta</span>
                        ) : isSelected ? (
                          <Check className="w-4 h-4 text-primary font-black" />
                        ) : null}
                      </div>
                    );
                  })}
                </div>

                {racialSkillRules.choiceCount > 0 && (
                  <div className="mt-6 border-t border-white/10 pt-5 text-left">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-heading font-bold uppercase text-purple-300">
                          Perícias Raciais ({selectedRace.name})
                        </p>
                        <p className="mt-1 text-[10px] leading-relaxed text-zinc-400">
                          Sua linhagem concede {racialSkillRules.choiceCount} perícia(s) adicional(is) à escolha.
                        </p>
                      </div>
                      <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-2.5 py-1 text-[9px] font-bold text-purple-300">
                        {selectedRacialSkills.length}/{racialSkillRules.choiceCount}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {racialSkillRules.choicePool.map((skillName) => {
                        const locked = selectedBackground.skills.includes(skillName) || fixedRacialSkills.includes(skillName) || selectedSkills.includes(skillName) || selectedOverlapSkills.includes(skillName);
                        const selected = selectedRacialSkills.includes(skillName);
                        return (
                          <button
                            key={skillName}
                            type="button"
                            disabled={locked}
                            onClick={() => {
                              setSelectedRacialSkills((prev) => {
                                if (prev.includes(skillName)) return prev.filter((s) => s !== skillName);
                                if (prev.length >= racialSkillRules.choiceCount) {
                                  if (racialSkillRules.choiceCount === 1) return [skillName];
                                  return [...prev.slice(1), skillName];
                                }
                                return [...prev, skillName];
                              });
                            }}
                            className={`min-h-10 rounded-lg border px-2 text-[10px] font-bold transition-colors ${
                              locked
                                ? "border-zinc-800 bg-zinc-900/40 text-zinc-600 cursor-not-allowed"
                                : selected
                                  ? "border-purple-400 bg-purple-900/40 text-purple-200"
                                  : "border-white/10 bg-black/20 text-zinc-400 hover:border-purple-500/40 hover:text-white"
                            }`}
                          >
                            {skillName}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {bgOverlapCount > 0 && (
                  <div className="mt-6 border-t border-white/10 pt-5 text-left">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-heading font-bold uppercase text-emerald-400">
                          Substituição de Sobreposição (Livro do Jogador)
                        </p>
                        <p className="mt-1 text-[10px] leading-relaxed text-zinc-400">
                          Sua raça e antecedente concedem a mesma perícia. Escolha {bgOverlapCount} perícia(s) livre(s) substituta(s).
                        </p>
                      </div>
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[9px] font-bold text-emerald-300">
                        {selectedOverlapSkills.length}/{bgOverlapCount}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {ALL_SKILLS.map((s) => s.name).map((skillName) => {
                        const locked = selectedBackground.skills.includes(skillName) || fixedRacialSkills.includes(skillName) || selectedSkills.includes(skillName) || selectedRacialSkills.includes(skillName);
                        const selected = selectedOverlapSkills.includes(skillName);
                        return (
                          <button
                            key={skillName}
                            type="button"
                            disabled={locked}
                            onClick={() => {
                              setSelectedOverlapSkills((prev) => {
                                if (prev.includes(skillName)) return prev.filter((s) => s !== skillName);
                                if (prev.length >= bgOverlapCount) return [...prev.slice(1), skillName];
                                return [...prev, skillName];
                              });
                            }}
                            className={`min-h-10 rounded-lg border px-2 text-[10px] font-bold transition-colors ${
                              locked
                                ? "border-zinc-800 bg-zinc-900/40 text-zinc-600 cursor-not-allowed"
                                : selected
                                  ? "border-emerald-400 bg-emerald-900/40 text-emerald-200"
                                  : "border-white/10 bg-black/20 text-zinc-400 hover:border-emerald-500/40 hover:text-white"
                            }`}
                          >
                            {skillName}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {selectedClass?.name === "Ladino" && (
                  <div className="mt-6 border-t border-white/10 pt-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-heading font-bold uppercase text-primary">Especialização do Ladino</p>
                        <p className="mt-1 text-[10px] leading-relaxed text-zinc-500">
                          Escolha duas proficiências. O bônus de proficiência será dobrado nesses testes.
                        </p>
                      </div>
                      <span className="rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 text-[9px] font-bold text-primary">
                        {selectedExpertise.length}/2
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {Array.from(new Set([...selectedBackground.skills, ...fixedRacialSkills, ...selectedRacialSkills, ...selectedOverlapSkills, ...selectedSkills])).map(skillName => {
                        const selected = selectedExpertise.includes(skillName);
                        return (
                          <button
                            key={skillName}
                            type="button"
                            onClick={() => {
                              setSelectedExpertise(previous => {
                                if (previous.includes(skillName)) return previous.filter(skill => skill !== skillName);
                                if (previous.length >= 2) return [...previous.slice(1), skillName];
                                return [...previous, skillName];
                              });
                            }}
                            aria-pressed={selected}
                            className={`min-h-10 rounded-lg border px-2 text-[10px] font-bold transition-colors ${
                              selected
                                ? "border-primary bg-primary/15 text-primary"
                                : "border-white/10 bg-black/20 text-zinc-500 hover:border-white/20 hover:text-zinc-200"
                            }`}
                          >
                            {skillName}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="md:col-span-1 bg-[#0f0f18]/80 border border-primary/20 rounded-2xl p-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <p className="text-[10px] font-heading font-bold text-primary/80 uppercase tracking-widest">Grimório de Perícias</p>
                  <div className="flex flex-col gap-2">
                    {selectedBackground.skills.map((s: string) => (
                      <div key={`bg-${s}`} className="flex justify-between items-center text-xs p-1">
                        <span className="text-[#8a8a93] font-bold flex items-center gap-1.5"><Shield className="w-3 h-3" /> {s}</span>
                        <span className="text-[9px] text-[#8a8a93] uppercase">Antecedente</span>
                      </div>
                    ))}
                    {[...fixedRacialSkills, ...selectedRacialSkills].map((s: string) => (
                      <div key={`race-${s}`} className="flex justify-between items-center text-xs p-1 border-t border-white/5 pt-2">
                        <span className="text-purple-300 font-bold flex items-center gap-1.5"><Star className="w-3 h-3" /> {s}</span>
                        <span className="text-[9px] text-purple-300 uppercase">Raça</span>
                      </div>
                    ))}
                    {selectedOverlapSkills.map((s: string) => (
                      <div key={`ov-${s}`} className="flex justify-between items-center text-xs p-1 border-t border-white/5 pt-2">
                        <span className="text-emerald-300 font-bold flex items-center gap-1.5"><Check className="w-3 h-3" /> {s}</span>
                        <span className="text-[9px] text-emerald-300 uppercase">Substituta</span>
                      </div>
                    ))}
                    {selectedSkills.map(s => (
                      <div key={`cls-${s}`} className="flex justify-between items-center text-xs p-1 border-t border-white/5 pt-2">
                        <span className="text-white font-bold flex items-center gap-1.5"><Swords className="w-3 h-3" /> {s}</span>
                        <span className="text-[9px] text-primary uppercase font-bold">Classe</span>
                      </div>
                    ))}
                  </div>
                </div>

                {validationMsg && (
                  <p className="text-[10px] text-amber-400 font-medium pt-3">{validationMsg}</p>
                )}

                <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 border-t border-white/5 pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(getStepIndex("stats"))}
                    className="flex min-h-11 items-center gap-1 rounded-lg px-2 text-[10px] font-bold text-[#8a8a93] transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Voltar
                  </button>
                  <Button
                    type="button"
                    onClick={() => tryAdvanceTo((isSpellcaster || hasRacialCantripChoice) ? "spells" : "identity")}
                    className="btn-gold min-h-11 min-w-0 whitespace-normal px-3 py-2 text-center text-[10px] font-black leading-tight sm:text-xs"
                  >
                    {(isSpellcaster || hasRacialCantripChoice) ? "Definir Magias" : "Avançar para Identidade"}
                    <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 5: SPELLS LIST ── */}
        {step === getStepIndex("spells") && (
          <div className="space-y-6 animate-slide-up">
            <div className="border-b border-[#c9a84c]/20 pb-3 flex justify-between items-end">
              <div>
                <h2 className="text-3xl font-heading font-black text-[#c9a84c] uppercase tracking-wider">Livro de Feitiços (300+ Magias)</h2>
                <p className="text-[#8a8a93] text-xs mt-1">
                  {isSpellcaster 
                    ? `Filtros automáticos para ${selectedClass.name}. Escolha ${spellSelection.cantrips} Truque(s) e ${spellSelection.spells} Magia(s) de 1º Círculo.` 
                    : (hasRacialCantripChoice ? `Sua herança de ${selectedRace.name} concede 1 Truque de Mago à sua escolha.` : `${selectedClass?.name} não canaliza magias arcanas no nível 1. Prossiga para a identidade.`)}
                </p>
              </div>
              {(isSpellcaster || hasRacialCantripChoice) && (
                <div className="bg-[#1a1025] border border-primary/30 rounded-xl px-4 py-2 flex gap-4 text-xs font-bold font-heading">
                  <div>
                    <span className="block text-[8px] text-[#8a8a93] uppercase">Truques</span>
                    <span className="text-primary">{selectedCantrips.length}/{spellSelection.cantrips}</span>
                  </div>
                  {isSpellcaster && (
                    <div>
                      <span className="block text-[8px] text-[#8a8a93] uppercase">Magias Nv 1</span>
                      <span className="text-primary">{selectedSpells.length}/{spellSelection.spells}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {(!isSpellcaster && !hasRacialCantripChoice) ? (
              <div className="bg-[#0f0f18]/80 border border-primary/20 rounded-2xl p-10 text-center space-y-4">
                <p className="text-sm text-[#8a8a93] font-serif italic">"Sua força reside no aço de sua espada e na tenacidade do seu escudo."</p>
                <div className="flex justify-between items-center max-w-sm mx-auto">
                  <button onClick={() => setStep(getStepIndex("skills"))} className="text-xs text-[#8a8a93] hover:text-white transition-colors">Voltar</button>
                  <Button onClick={() => setStep(getStepIndex("identity"))} className="btn-gold text-xs">Avançar para Identidade</Button>
                </div>
              </div>
            ) : (
              <div className={`grid grid-cols-1 ${isSpellcaster ? "md:grid-cols-2" : ""} gap-6`}>
                {/* Cantrips (0) selector */}
                <div className="bg-[#0f0f18]/80 border border-primary/20 rounded-2xl p-6 space-y-3">
                  <p className="text-[10px] font-heading font-bold text-primary/80 uppercase tracking-widest">Truques (Cantrips) Disponíveis ({availableCantrips.length})</p>
                  <div className="space-y-2">
                    {availableCantrips.map(c => {
                      const isSelected = selectedCantrips.includes(c.name_pt);
                      const maxCantrips = spellSelection.cantrips;
                      return (
                        <div
                          key={c.id}
                          onClick={() => {
                            if (isSelected) {
                              setSelectedCantrips(prev => prev.filter(item => item !== c.name_pt));
                            } else if (selectedCantrips.length < maxCantrips) {
                              setSelectedCantrips(prev => [...prev, c.name_pt]);
                            }
                          }}
                          className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                            isSelected
                              ? "bg-[#18182b] border-[#c9a84c]"
                              : "bg-[#07070b] border-zinc-900 hover:border-zinc-800"
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <div>
                              <span className="font-heading text-xs font-bold text-white uppercase">{c.name_pt}</span>
                              <span className="block text-[8px] text-[#8a8a93] uppercase font-bold mt-0.5">{c.school}</span>
                            </div>
                            {isSelected && <Check className="w-3.5 h-3.5 text-primary" />}
                          </div>
                          <p className="text-[9px] text-[#8a8a93] mt-1 font-serif line-clamp-2">{c.description}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Level 1 Spells selector */}
                {isSpellcaster && (
                  <div className="bg-[#0f0f18]/80 border border-primary/20 rounded-2xl p-6 space-y-3 flex flex-col justify-between">
                    <div className="space-y-3">
                      <p className="text-[10px] font-heading font-bold text-primary/80 uppercase tracking-widest">Magias de 1º Círculo ({availableSpells.length})</p>
                      <div className="space-y-2">
                        {availableSpells.map(s => {
                          const isSelected = selectedSpells.includes(s.name_pt);
                          return (
                            <div
                              key={s.id}
                              onClick={() => {
                                if (isSelected) {
                                  setSelectedSpells(prev => prev.filter(item => item !== s.name_pt));
                                } else if (selectedSpells.length < spellSelection.spells) {
                                  setSelectedSpells(prev => [...prev, s.name_pt]);
                                }
                              }}
                              className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                                isSelected
                                  ? "bg-[#18182b] border-[#c9a84c]"
                                  : "bg-[#07070b] border-zinc-900 hover:border-zinc-800"
                              }`}
                            >
                              <div className="flex justify-between items-center">
                                <div>
                                  <span className="font-heading text-xs font-bold text-white uppercase">{s.name_pt}</span>
                                  <span className="block text-[8px] text-[#8a8a93] uppercase font-bold mt-0.5">{s.school}</span>
                                </div>
                                {isSelected && <Check className="w-3.5 h-3.5 text-primary" />}
                              </div>
                              <p className="text-[9px] text-[#8a8a93] mt-1 font-serif line-clamp-2">{s.description}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {(isSpellcaster || hasRacialCantripChoice) && (
              <div className="flex justify-between items-center gap-4 pt-4 border-t border-white/5 bg-[#0f0f18]/80 border border-primary/20 rounded-2xl p-6">
                <button onClick={() => setStep(getStepIndex("skills"))} className="text-xs text-[#8a8a93] hover:text-white transition-colors">Voltar</button>
                <div className="flex flex-col items-end gap-1">
                  {validationMsg && (
                    <span className="text-[10px] text-amber-400 font-medium">{validationMsg}</span>
                  )}
                  <Button onClick={() => tryAdvanceTo("identity")} className="btn-gold text-xs">
                    Batizar Herói
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── STEP 6: IDENTITY (NAME & ALIGNMENT) ── */}
        {step === getStepIndex("identity") && (
          <div className="space-y-6 animate-slide-up max-w-2xl mx-auto w-full">
            <div className="border-b border-[#c9a84c]/20 pb-3">
              <h2 className="text-3xl font-heading font-black text-[#c9a84c] uppercase tracking-wider">Identidade & Destino</h2>
              <p className="text-[#8a8a93] text-xs mt-1">O nome é a primeira magia que conjuramos. Defina seu alinhamento e gere seu prelúdio.</p>
            </div>

            <div className="bg-[#0f0f18]/80 border border-primary/20 rounded-2xl p-6 gap-6 grid grid-cols-1 md:grid-cols-3 text-left">
              <div className="md:col-span-2 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-heading font-bold text-primary/80 uppercase tracking-widest block">Nome do Protagonista</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Ex: Thorgar Barba-de-Ferro..."
                      className="w-full bg-[#07070b]/60 border-b-2 border-transparent border-b-[#c9a84c]/20 px-4 py-3 pr-12 text-xl text-[#e8dfc0] font-heading uppercase placeholder-zinc-700 outline-none focus:border-b-[#c9a84c] transition-colors"
                    />
                    <button
                      onClick={generateRandomName}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-primary/50 hover:text-primary hover:bg-primary/10 transition-colors"
                      title="Gerar nome aleatório"
                    >
                      <Dices className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-heading font-bold text-primary/80 uppercase tracking-widest block">Alinhamento (Conduta)</label>
                    <select
                      value={alignment}
                      onChange={e => setAlignment(e.target.value)}
                      className="w-full bg-[#07070b] border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-[#e8dfc0] outline-none"
                    >
                      {ALIGNMENTS.map(align => (
                        <option key={align} value={align} className="bg-[#07070b] text-[#e8dfc0]">{align}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="flex flex-col justify-end">
                    <button
                      onClick={generateLore}
                      disabled={!name.trim() || aiGenerating}
                      className="w-full bg-[#1a1025] hover:bg-[#2d1b4e] text-purple-200 border border-purple-500/30 text-xs font-bold py-2.5 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50 h-10"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {aiGenerating ? "Simulando destino..." : "Escrever Prelúdio (IA)"}
                    </button>
                  </div>
                </div>

                <details className="rounded-xl border border-primary/15 bg-black/20 p-4 text-left">
                  <summary className="cursor-pointer text-xs font-heading font-bold uppercase tracking-wider text-primary">
                    Personalidade e aparência
                    <span className="ml-2 font-sans normal-case tracking-normal text-zinc-500">(opcional, recomendado)</span>
                  </summary>
                  <p className="mt-2 text-xs text-zinc-500">Campos clássicos da ficha. Você pode preenchê-los agora ou durante a sessão zero.</p>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      ["Traços de personalidade", personalityTraits, setPersonalityTraits],
                      ["Ideais", ideals, setIdeals],
                      ["Vínculos", bonds, setBonds],
                      ["Defeitos", flaws, setFlaws],
                    ].map(([label, value, setter]) => (
                      <label key={label as string} className="space-y-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        {label as string}
                        <textarea
                          value={value as string}
                          onChange={e => (setter as React.Dispatch<React.SetStateAction<string>>)(e.target.value)}
                          rows={2}
                          className="mt-1 w-full resize-y rounded-lg border border-zinc-800 bg-[#07070b] px-3 py-2 text-xs font-normal normal-case tracking-normal text-[#e8dfc0] outline-none focus:border-primary"
                        />
                      </label>
                    ))}
                    <label className="space-y-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400 sm:col-span-2">
                      Aparência (idade, altura, olhos, pele e cabelo)
                      <textarea
                        value={appearance}
                        onChange={e => setAppearance(e.target.value)}
                        rows={2}
                        className="mt-1 w-full resize-y rounded-lg border border-zinc-800 bg-[#07070b] px-3 py-2 text-xs font-normal normal-case tracking-normal text-[#e8dfc0] outline-none focus:border-primary"
                      />
                    </label>
                  </div>
                </details>

                {aiLore && (
                  <div className="rounded-xl p-4 border border-purple-500/20 text-xs text-purple-200 leading-relaxed font-serif italic border-l-2 border-purple-500/50 pl-4 bg-purple-950/5 animate-scale-in">
                    "{aiLore}"
                  </div>
                )}
              </div>

              {/* Coluna do Retrato */}
              <div className="flex flex-col items-center justify-center border-t md:border-t-0 md:border-l border-white/5 pt-6 md:pt-0 md:pl-6 space-y-4">
                <span className="text-[10px] font-heading font-bold text-primary/80 uppercase tracking-widest block text-center">Retrato da Lenda</span>
                <div className="relative w-40 h-52 rounded-2xl overflow-hidden border-2 border-primary/30 shadow-[0_0_25px_rgba(0,0,0,0.5)] group cursor-pointer"
                  onClick={() => setShowPortraitModal(true)}>
                  <img src={imageUrl || "/portrait-placeholder.png"} alt="Retrato" className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 text-xs text-[#c9a84c] font-bold">
                    <Camera className="w-5 h-5" />
                    Alterar Retrato
                  </div>
                </div>
                <Button 
                  onClick={() => setShowPortraitModal(true)}
                  variant="ghost" 
                  className="text-xs font-bold text-primary hover:text-white border border-primary/20 hover:bg-primary/10 w-full h-9 rounded-xl flex items-center justify-center gap-1"
                >
                  <Camera className="w-3.5 h-3.5" /> Personalizar Retrato
                </Button>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-white/5">
              <button onClick={() => setStep(getStepIndex(isSpellcaster ? "spells" : "skills"))} className="text-xs text-[#8a8a93] hover:text-white transition-colors">Voltar</button>
              <Button onClick={() => setStep(getStepIndex("review"))} disabled={!name.trim()} className="btn-gold text-xs">
                Avançar para Consagração
              </Button>
            </div>
          </div>
        )}


        {/* ── STEP 7: FINAL REVIEW (CONSAGRAÇÃO) ── */}
        {step === getStepIndex("review") && (
          <div className="space-y-6 animate-scale-in max-w-2xl mx-auto w-full">
            <div className="text-center space-y-2">
              <h2 className="text-4xl font-heading font-black text-[#c9a84c] uppercase tracking-widest">Consagração da Lenda</h2>
              <p className="text-[#8a8a93] text-xs font-serif italic">"Verifique as escrituras de sua história. Se tudo estiver correto, sele o pacto."</p>
            </div>

            <div className="bg-[#0f0f18]/80 border border-primary/20 rounded-2xl overflow-hidden shadow-2xl">
              <div className="p-6 border-b border-white/5 bg-gradient-to-r from-purple-950/20 to-zinc-950 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="flex gap-4 items-center">
                  <div className="w-16 h-20 rounded-xl overflow-hidden border border-primary/30 shrink-0 shadow-lg">
                    <img src={imageUrl || "/portrait-placeholder.png"} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <span className="text-[10px] text-primary/70 uppercase tracking-widest font-bold font-heading">
                      {selectedRace.name} ({selectedSubrace?.name || "Padrão"}) • {selectedBackground.name}
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-heading font-black text-white uppercase mt-0.5 leading-tight">{name}</h3>
                    {selectedClass && (
                      <span className="inline-block text-[9px] bg-primary/10 border border-primary/30 text-primary font-bold px-2 py-0.5 rounded mt-1.5 uppercase tracking-wide">
                        <Sword className="inline-block w-3 h-3 mr-1" /> {selectedClass.name}{selectedSubclass?.name ? ` (${selectedSubclass.name})` : ""}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <span className="block text-[8px] text-[#8a8a93] uppercase font-bold tracking-widest">Alinhamento</span>
                  <span className="text-xs text-[#e8dfc0] font-heading font-bold uppercase">{alignment}</span>
                </div>
              </div>


              <div className="grid grid-cols-6 divide-x divide-white/5 bg-black/40 border-b border-white/5">
                {Object.keys(baseStats).map(stat => (
                  <div key={stat} className="py-4 text-center">
                    <span className="block text-[8px] text-[#8a8a93] uppercase font-bold tracking-wider">{stat}</span>
                    <span className="text-base font-heading font-black text-white">{getFinalStat(stat)}</span>
                    <span className="block text-[9px] text-primary font-bold mt-0.5">{getMod(getFinalStat(stat))}</span>
                  </div>
                ))}
              </div>

              <div className="p-6 border-b border-white/5 space-y-2">
                <p className="text-[9px] text-[#8a8a93] uppercase font-bold tracking-widest">Perícias Treinadas</p>
                <div className="flex flex-wrap gap-2">
                  {Array.from(new Set([...selectedBackground.skills, ...fixedRacialSkills, ...selectedRacialSkills, ...selectedOverlapSkills, ...selectedSkills])).map((s, idx) => (
                    <span key={idx} className="bg-zinc-900 border border-zinc-800 text-[10px] text-white px-2.5 py-1 rounded-lg">
                      <Shield className="inline-block w-3 h-3 mr-1" /> {s}
                    </span>
                  ))}
                </div>
              </div>

              {(selectedCantrips.length > 0 || selectedSpells.length > 0) && (
                <div className="p-6 border-b border-white/5 space-y-2">
                  <p className="text-[9px] text-[#8a8a93] uppercase font-bold tracking-widest">Truques e Magias de 1º Círculo</p>
                  <div className="flex flex-wrap gap-2">
                    {[...selectedCantrips, ...selectedSpells].map((spell, idx) => (
                      <span key={idx} className="bg-primary/5 border border-primary/20 text-[10px] text-primary px-2.5 py-1 rounded-lg font-bold">
                        <Wand2 className="inline-block w-3 h-3 mr-1" /> {spell}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-6 bg-black/10 font-serif italic text-xs text-[#8a8a93] leading-relaxed border-t border-white/5">
                "{aiLore || `Uma nova lenda surge na Costa da Espada. ${name}, o ${selectedRace.name} ${selectedClass?.name || "Guerreiro"}, inicia seu conto sob a vigília das estrelas.`}"
              </div>
            </div>

            {error && (
              <div className="p-4 rounded-xl border border-red-900/50 bg-red-950/20 text-red-400 text-xs text-center font-bold">
                {error}
              </div>
            )}

            <div className="flex justify-between items-center pt-4 border-t border-white/5">
              <button onClick={() => setStep(getStepIndex("identity"))} className="text-xs text-[#8a8a93] hover:text-white transition-colors">Voltar</button>
              <Button onClick={handleSave} disabled={saving} className="btn-gold flex items-center gap-2 text-xs font-black">
                {saving ? "Inscrevendo Lenda..." : "Consagrar Herói"}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile contextual details sheet */}
      {isMobileDetailOpen && (
        <div className="fixed inset-0 z-[100] md:hidden">
          <button
            type="button"
            aria-label="Fechar painel de detalhes"
            onClick={() => setActiveMobileDetail(null)}
            className="absolute inset-0 w-full h-full bg-black/75 backdrop-blur-sm cursor-default"
          />
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-drawer-title"
            onKeyDown={handleDrawerKeyDown}
            className="absolute inset-x-0 bottom-0 h-[min(88dvh,760px)] bg-[#0c0d14] border-t border-primary/30 rounded-t-3xl shadow-[0_-24px_80px_rgba(0,0,0,0.75)] overflow-hidden flex flex-col animate-in slide-in-from-bottom duration-300"
          >
            <div className="shrink-0 px-4 py-3 border-b border-white/10 bg-[#09090e]/95 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[9px] text-primary uppercase tracking-[0.18em] font-bold">Detalhes da escolha</p>
                <h2
                  id="mobile-drawer-title"
                  tabIndex={-1}
                  className="text-base font-heading font-black text-white uppercase tracking-wide truncate focus:outline-none"
                >
                  {activeMobileDetail === "race" && selectedRace?.name}
                  {activeMobileDetail === "class" && selectedClass?.name}
                  {activeMobileDetail === "background" && selectedBackground?.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveMobileDetail(null)}
                aria-label="Fechar detalhes"
                className="w-10 h-10 rounded-full border border-white/10 bg-white/5 text-[#a0a0aa] hover:text-white hover:bg-white/10 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar overscroll-contain">
              {activeMobileDetail === "race" && renderRaceDetailsContent()}
              {activeMobileDetail === "class" && renderClassDetailsContent()}
              {activeMobileDetail === "background" && renderBackgroundDetailsContent()}
            </div>

            <div className="shrink-0 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] bg-[#09090e]/95 border-t border-white/10 flex items-center gap-3">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setActiveMobileDetail(null)}
                aria-label="Voltar à lista de escolhas"
                className="w-11 h-11 p-0 shrink-0 text-[#a0a0aa] hover:text-white border border-white/10"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                type="button"
                onClick={() => {
                  let advanced = false;
                  if (activeMobileDetail === "race") advanced = tryAdvanceTo("class");
                  if (activeMobileDetail === "class") advanced = tryAdvanceTo("background");
                  if (activeMobileDetail === "background") advanced = tryAdvanceTo("stats");
                  if (advanced) setActiveMobileDetail(null);
                }}
                className="btn-gold h-11 flex-1 text-xs font-black flex items-center justify-center gap-1.5"
              >
                Confirmar escolha <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Portrait Customization Modal */}
      {showPortraitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-6 animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-labelledby="portrait-dialog-title"
        >
          <div className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-primary/25 bg-[#0b0910] text-left shadow-[0_28px_100px_rgba(0,0,0,0.8)]">
            <header className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-primary/70">Identidade visual</p>
                <h3 id="portrait-dialog-title" className="mt-1 font-heading text-xl font-bold text-primary">
                  Retrato do personagem
                </h3>
                <p className="mt-1 max-w-lg text-xs leading-relaxed text-zinc-400">
                  Gere uma arte, envie uma imagem sua ou escolha um modelo pronto.
                </p>
              </div>
              <button
                type="button"
                onClick={() => { setShowPortraitModal(false); setCustomImageUrl(""); }}
                aria-label="Fechar personalização do retrato"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 text-zinc-400 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            <div className="grid shrink-0 grid-cols-3 border-b border-white/10 bg-black/20 p-2" role="tablist" aria-label="Origem do retrato">
              {[
                { id: "ai" as PortraitSource, label: "Gerar com IA", icon: Wand2 },
                { id: "upload" as PortraitSource, label: "Enviar imagem", icon: Upload },
                { id: "gallery" as PortraitSource, label: "Modelos", icon: Images },
              ].map(option => {
                const Icon = option.icon;
                const selected = portraitSource === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setPortraitSource(option.id)}
                    className={`flex min-h-10 items-center justify-center gap-2 rounded-lg px-2 text-[10px] font-bold uppercase tracking-wide transition-colors sm:text-xs ${
                      selected
                        ? "bg-primary text-black shadow-[0_6px_18px_rgba(201,168,76,0.18)]"
                        : "text-zinc-500 hover:bg-white/5 hover:text-zinc-200"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto custom-scrollbar">
              {portraitSource === "ai" && (
                <div className="grid gap-6 p-5 sm:grid-cols-[170px_minmax(0,1fr)] sm:p-6">
                  <aside className="space-y-3">
                    <div className="aspect-[4/5] overflow-hidden rounded-xl border border-white/10 bg-black/30">
                      {imageUrl ? (
                        <img src={imageUrl} alt="Prévia atual do personagem" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-zinc-700">
                          <User className="h-10 w-10" />
                        </div>
                      )}
                    </div>
                    <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                      <span className="block text-[9px] font-bold uppercase tracking-wider text-zinc-500">Base automática</span>
                      <span className="mt-1 block text-xs font-bold text-zinc-200">{selectedRace?.name} · {selectedClass?.name}</span>
                    </div>
                  </aside>

                  <div className="space-y-5">
                    <fieldset className="space-y-2">
                      <legend className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Enquadramento</legend>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: "portrait" as PortraitFraming, label: "Retrato", help: "Rosto e torso", icon: Camera },
                          { id: "full-body" as PortraitFraming, label: "Corpo inteiro", help: "Visual completo", icon: User },
                        ].map(option => {
                          const Icon = option.icon;
                          const selected = portraitFraming === option.id;
                          return (
                            <button
                              key={option.id}
                              type="button"
                              onClick={() => setPortraitFraming(option.id)}
                              aria-pressed={selected}
                              className={`rounded-xl border p-3 text-left transition-colors ${
                                selected
                                  ? "border-primary/70 bg-primary/10 text-white"
                                  : "border-white/10 bg-black/20 text-zinc-400 hover:border-white/20"
                              }`}
                            >
                              <Icon className={`mb-2 h-4 w-4 ${selected ? "text-primary" : "text-zinc-600"}`} />
                              <span className="block text-xs font-bold">{option.label}</span>
                              <span className="mt-0.5 block text-[9px] text-zinc-500">{option.help}</span>
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    <fieldset className="space-y-2">
                      <legend className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Apresentação</legend>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: "masculino" as AiGender, label: "Masculina" },
                          { id: "feminino" as AiGender, label: "Feminina" },
                          { id: "neutro" as AiGender, label: "Neutra" },
                        ].map(option => (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => setAiGender(option.id)}
                            aria-pressed={aiGender === option.id}
                            className={`min-h-9 rounded-lg border px-2 text-[10px] font-bold transition-colors ${
                              aiGender === option.id
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-white/10 bg-black/20 text-zinc-500 hover:text-zinc-200"
                            }`}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    <label className="block space-y-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        Como esse personagem deve parecer?
                      </span>
                      <Textarea
                        value={aiVisualBrief}
                        onChange={event => setAiVisualBrief(event.target.value)}
                        rows={4}
                        placeholder="Ex.: guerreira veterana, olhar sereno, tranças prateadas, armadura marcada por batalhas e manto azul-escuro"
                        className="resize-y border-white/10 bg-black/30 text-sm leading-relaxed text-white placeholder:text-zinc-600 focus-visible:border-primary"
                      />
                      <span className="block text-[9px] leading-relaxed text-zinc-600">
                        Raça e classe já entram automaticamente. Descreva apenas o que torna seu herói único.
                      </span>
                    </label>

                    <details className="rounded-xl border border-white/10 bg-black/20">
                      <summary className="cursor-pointer px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-zinc-400 hover:text-zinc-200">
                        Ajustes avançados
                      </summary>
                      <div className="grid gap-3 border-t border-white/10 p-4 sm:grid-cols-2">
                        {[
                          { label: "Cabelo", value: aiHair, setter: setAiHair, placeholder: "Longo, negro e ondulado" },
                          { label: "Olhos", value: aiEyes, setter: setAiEyes, placeholder: "Verdes brilhantes" },
                          { label: "Pele", value: aiSkin, setter: setAiSkin, placeholder: "Pálida com sardas" },
                          { label: "Corpo", value: aiBody, setter: setAiBody, placeholder: "Atlético, 1,80 m" },
                          { label: "Cicatrizes", value: aiScars, setter: setAiScars, placeholder: "No olho esquerdo" },
                          { label: "Tatuagens", value: aiTattoos, setter: setAiTattoos, placeholder: "Runas élficas" },
                          { label: "Roupa", value: aiClothing, setter: setAiClothing, placeholder: "Manto com capuz" },
                          { label: "Cores", value: aiColors, setter: setAiColors, placeholder: "Preto e dourado" },
                          { label: "Símbolos", value: aiSymbols, setter: setAiSymbols, placeholder: "Lua crescente" },
                        ].map(field => (
                          <label key={field.label} className="space-y-1">
                            <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">{field.label}</span>
                            <Input
                              placeholder={field.placeholder}
                              value={field.value}
                              onChange={event => field.setter(event.target.value)}
                              className="h-9 border-white/10 bg-black/30 text-xs text-white"
                            />
                          </label>
                        ))}
                      </div>
                    </details>

                    <Button
                      type="button"
                      onClick={generateAiImage}
                      disabled={generatingAiImage}
                      className="btn-gold h-12 w-full justify-center gap-2 text-xs font-black"
                    >
                      <Wand2 className="h-4 w-4" />
                      {generatingAiImage ? "Gerando arte..." : `Gerar ${portraitFraming === "full-body" ? "corpo inteiro" : "retrato"}`}
                    </Button>
                  </div>
                </div>
              )}

              {portraitSource === "upload" && (
                <div className="space-y-5 p-5 sm:p-6">
                  <label className="flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-primary/35 bg-primary/[0.04] px-6 text-center transition-colors hover:border-primary/70 hover:bg-primary/[0.07]">
                    <Upload className="h-7 w-7 text-primary" />
                    <span className="mt-3 text-sm font-bold text-white">Escolher imagem do dispositivo</span>
                    <span className="mt-1 text-[10px] text-zinc-500">PNG, JPG ou WebP</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setImageUrl(reader.result as string);
                          setShowPortraitModal(false);
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>

                  <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-white/10" />
                    <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-600">ou use um link</span>
                    <div className="h-px flex-1 bg-white/10" />
                  </div>

                  <label className="space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">URL da imagem</span>
                    <div className="flex gap-2">
                      <div className="relative min-w-0 flex-1">
                        <Link2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-600" />
                        <Input
                          placeholder="https://exemplo.com/personagem.jpg"
                          value={customImageUrl}
                          onChange={event => setCustomImageUrl(event.target.value)}
                          className="h-11 border-white/10 bg-black/30 pl-10 text-xs text-white"
                        />
                      </div>
                      <Button
                        type="button"
                        disabled={!customImageUrl.trim()}
                        onClick={() => {
                          setImageUrl(customImageUrl.trim());
                          setCustomImageUrl("");
                          setShowPortraitModal(false);
                        }}
                        className="btn-gold h-11 shrink-0 px-5 text-xs font-bold"
                      >
                        Usar imagem
                      </Button>
                    </div>
                  </label>
                </div>
              )}

              {portraitSource === "gallery" && (
                <div className="p-5 sm:p-6">
                  <div className="mb-4">
                    <h4 className="text-sm font-bold text-white">Modelos do Códice</h4>
                    <p className="mt-1 text-[10px] text-zinc-500">Escolha uma base pronta. Você poderá trocar depois.</p>
                  </div>
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                    {PRESET_PORTRAITS.map(preset => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => {
                          setImageUrl(preset.url);
                          setShowPortraitModal(false);
                        }}
                        className="group overflow-hidden rounded-xl border border-white/10 bg-black/30 text-left transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <img src={preset.url} alt="" className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                        <span className="block truncate px-2 py-2 text-[9px] font-bold text-zinc-400 group-hover:text-white">{preset.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-white/10 bg-black/20 px-5 py-3 sm:px-6">
              <button
                type="button"
                onClick={() => {
                  setImageUrl(getRacePresetImage(selectedRace?.name));
                  setShowPortraitModal(false);
                }}
                className="flex min-h-10 items-center gap-2 rounded-lg px-2 text-[10px] font-bold text-zinc-500 transition-colors hover:bg-white/5 hover:text-zinc-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restaurar padrão da raça
              </button>
              <Button type="button" variant="ghost" onClick={() => setShowPortraitModal(false)} className="h-10 text-xs text-zinc-300">
                Concluir
              </Button>
            </footer>
          </div>
        </div>
      )}

      <RaceFeatureDetailsModal
        feature={activeRacialFeature}
        onClose={() => setActiveRacialFeature(null)}
      />
    </div>
  );
}

