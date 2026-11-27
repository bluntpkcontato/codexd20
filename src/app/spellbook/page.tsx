/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
"use client";

import { useState, useMemo, useRef, useEffect, useDeferredValue } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, BookOpen, Star, ChevronLeft, Filter, Zap, Globe, Clock, Target, Hourglass, X } from "lucide-react";

import spellsDataPt from "@/data/spells_pt.json";
import { spellMatchesClass } from "@/utils/dndMath";
import { OptimizedLoopVideo } from "@/components/OptimizedLoopVideo";
import { SITE_ART } from "@/data/siteArt";

const FAVORITES_STORAGE_KEY = "codex_spell_favorites_v1";

// Catálogo unificado enxuto em pt-BR (elimina 968 KB de spells.json duplicado no bundle cliente)
const SPELLS = (spellsDataPt as any[]).map((pt, idx) => {
  const finalName = pt?.name_pt || pt?.name_en || "Magia Sem Nome";
  const originalName = pt?.name_en || finalName;
  const descText = pt?.description || "Sem descrição disponível.";
  const baseClasses: string[] = Array.isArray(pt?.classes) ? [...pt.classes] : [];
  if (spellMatchesClass(pt, "Artífice") && !baseClasses.includes("Artífice")) {
    baseClasses.push("Artífice");
  }

  return {
    id: idx + 1,
    slug: pt?.id || `spell-${idx}`,
    rawSpell: pt,
    name: finalName,
    original: originalName,
    nameLower: finalName.toLowerCase(),
    originalLower: originalName.toLowerCase(),
    descLower: descText.toLowerCase(),
    level: pt?.level !== undefined ? pt.level : 0,
    school: pt?.school || "Evocação",
    castingTime: pt?.casting_time || "1 ação",
    range: pt?.range || "9 metros",
    components: pt?.components || "V, S",
    duration: pt?.duration || "Instantânea",
    concentration: Boolean(pt?.concentration),
    ritual: Boolean(pt?.ritual),
    classes: baseClasses,
    tags: [String(pt?.school || "evocação").toLowerCase()],
    description: descText,
    hasTranslation: Boolean(pt?.description && pt.description.length > 5),
  };
});

const SCHOOLS = ["Todas", "Evocação", "Abjuração", "Encantamento", "Transmutação", "Adivinhação", "Conjuração", "Ilusão", "Necromancia"];
const LEVELS = ["Todos", "Truque", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
const CLASSES_FILTER = ["Todas", "Mago", "Clérigo", "Druida", "Bardo", "Feiticeiro", "Bruxo", "Paladino", "Patrulheiro", "Artífice"];

const SCHOOL_COLORS: Record<string, { badge: string; glow: string; accent: string }> = {
  "Evocação":    { badge: "text-orange-400 border-orange-400/40 bg-orange-400/10", glow: "shadow-orange-500/20", accent: "#f97316" },
  "Abjuração":   { badge: "text-blue-400 border-blue-400/40 bg-blue-400/10",       glow: "shadow-blue-500/20",   accent: "#60a5fa" },
  "Encantamento":{ badge: "text-pink-400 border-pink-400/40 bg-pink-400/10",        glow: "shadow-pink-500/20",   accent: "#f472b6" },
  "Transmutação":{ badge: "text-green-400 border-green-400/40 bg-green-400/10",     glow: "shadow-green-500/20",  accent: "#4ade80" },
  "Adivinhação": { badge: "text-cyan-400 border-cyan-400/40 bg-cyan-400/10",        glow: "shadow-cyan-500/20",   accent: "#22d3ee" },
  "Conjuração":  { badge: "text-amber-400 border-amber-400/40 bg-amber-400/10",     glow: "shadow-amber-500/20",  accent: "#fbbf24" },
  "Ilusão":      { badge: "text-purple-400 border-purple-400/40 bg-purple-400/10",  glow: "shadow-purple-500/20", accent: "#a78bfa" },
  "Necromancia": { badge: "text-red-400 border-red-400/40 bg-red-400/10",           glow: "shadow-red-500/20",    accent: "#f87171" },
};

const SCHOOL_ICONS: Record<string, string> = {
  "Evocação": "", "Abjuração": "", "Encantamento": "",
  "Transmutação": "", "Adivinhação": "", "Conjuração": "",
  "Ilusão": "", "Necromancia": "",
};

function LevelBadge({ level, size = "md" }: { level: number; size?: "sm" | "md" | "lg" }) {
  const sizes = { sm: "w-8 h-8 text-xs", md: "w-10 h-10 text-sm", lg: "w-14 h-14 text-lg" };
  return (
    <div className={`${sizes[size]} rounded-full border-2 border-primary/40 flex items-center justify-center font-heading font-bold text-primary shrink-0 bg-primary/5`}>
      {level === 0 ? <Zap className={size === "lg" ? "w-6 h-6" : "w-4 h-4"} /> : level}
    </div>
  );
}

export default function SpellbookPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [school, setSchool] = useState("Todas");
  const [levelFilter, setLevelFilter] = useState("Todos");
  const [classFilter, setClassFilter] = useState("Todas");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  });
  const [selected, setSelected] = useState<any>(null);
  const [showFilters, setShowFilters] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  const filtered = useMemo(() => {
    const searchLower = (deferredSearch || "").trim().toLowerCase();
    
    return SPELLS.filter(s => {
      if (onlyFavorites && !favorites.includes(s.slug)) return false;

      // Filtragem por filtros rápidos primeiro (extremamente rápidas)
      const matchSchool = school === "Todas" || s.school === school;
      if (!matchSchool) return false;

      const matchLevel =
        levelFilter === "Todos" ||
        (levelFilter === "Truque" ? s.level === 0 : s.level === parseInt(levelFilter));
      if (!matchLevel) return false;

      const matchClass = classFilter === "Todas" || (s.classes && s.classes.includes(classFilter));
      if (!matchClass) return false;

      // Busca textual por string se especificada
      if (searchLower) {
        const matchSearch =
          s.nameLower.includes(searchLower) ||
          s.originalLower.includes(searchLower) ||
          s.descLower.includes(searchLower);
        return matchSearch;
      }

      return true;
    });
  }, [deferredSearch, school, levelFilter, classFilter, onlyFavorites, favorites]);

  const toggleFav = (slug: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setFavorites(prev => prev.includes(slug) ? prev.filter(f => f !== slug) : [...prev, slug]);
  };

  const schoolStyle = selected ? SCHOOL_COLORS[selected.school] : null;

  // Group spells by level for display
  const grouped = useMemo(() => {
    const groups: Record<string, typeof filtered> = {};
    filtered.forEach(s => {
      const key = s.level === 0 ? "Truques" : `Nível ${s.level}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(s);
    });
    return groups;
  }, [filtered]);

  const groupKeys = useMemo(() => {
    const keys = Object.keys(grouped);
    return keys.sort((a, b) => {
      if (a === "Truques") return -1;
      if (b === "Truques") return 1;
      return parseInt(a.split(" ")[1]) - parseInt(b.split(" ")[1]);
    });
  }, [grouped]);

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden relative">
      {/* Background Video */}
      <OptimizedLoopVideo
        src="/grimorio.mp4"
        poster={SITE_ART.arcaneGrimoire.src}
        label="Grimório arcano animado"
        className="absolute inset-0 pointer-events-none z-0"
        videoClassName="object-center opacity-100 brightness-[0.62] contrast-[1.08] saturate-[1.08]"
      />
      <div className="absolute inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_50%_48%,rgba(3,15,14,.06),rgba(3,15,14,.28)_84%)]" />

      {/* Atmospheric Glow Orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full pointer-events-none opacity-30 select-none z-0"
        style={{ background: "radial-gradient(circle, rgba(15,163,127,0.04) 0%, transparent 70%)", filter: "blur(50px)" }} />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full pointer-events-none opacity-20 select-none z-0"
        style={{ background: "radial-gradient(circle, rgba(201,168,76,0.03) 0%, transparent 70%)", filter: "blur(60px)" }} />

      {/* Header */}
      <header className="border-b border-primary/20 bg-card/85 backdrop-blur-xl z-40 shrink-0 relative">
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => router.push("/dashboard")} className="text-primary hover:bg-primary/10 cursor-pointer">
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <BookOpen className="w-5 h-5 text-[#9c8033]" />
            <h1 className="text-lg font-heading font-black tracking-wider text-primary uppercase">Grimório de Magias</h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="text-muted-foreground text-xs font-serif italic hidden sm:inline">{filtered.length} magia{filtered.length !== 1 ? "s" : ""}</span>
            <Button
              variant="outline"
              size="sm"
              className={`cursor-pointer text-xs ${onlyFavorites ? "border-yellow-400/60 bg-yellow-400/10 text-yellow-300" : "border-primary/40 text-primary hover:bg-primary/10"}`}
              onClick={() => setOnlyFavorites(!onlyFavorites)}
            >
              <Star className={`w-3.5 h-3.5 mr-1.5 ${onlyFavorites ? "fill-current text-yellow-400" : ""}`} />
              Favoritas ({favorites.length})
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-primary/40 text-primary hover:bg-primary/10 cursor-pointer text-xs"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="w-3.5 h-3.5 mr-2" />
              Filtros
              {(school !== "Todas" || levelFilter !== "Todos" || classFilter !== "Todas") && (
                <span className="ml-2 w-1.5 h-1.5 rounded-full bg-primary inline-block" />
              )}
            </Button>
          </div>
        </div>

        {/* Search bar */}
        <div className="max-w-6xl mx-auto px-4 md:px-6 pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome, escola, descrição..."
              className="pl-9 bg-card/40 border-primary/20 focus:border-primary/50 text-sm h-10 rounded-xl"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Filters panel */}
        {showFilters && (
          <div className="border-t border-primary/15 bg-background/60">
            <div className="max-w-6xl mx-auto px-4 md:px-6 py-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <p className="text-[10px] text-primary font-heading font-bold uppercase tracking-wider">Escola</p>
                <div className="flex flex-wrap gap-1">
                  {SCHOOLS.map(s => (
                    <button key={s} onClick={() => setSchool(s)}
                      className={`text-[10px] px-2.5 py-1 rounded-full border transition-all cursor-pointer ${school === s ? "bg-primary text-background border-primary font-bold" : "border-primary/20 text-muted-foreground hover:border-primary/50 hover:text-foreground bg-card/25"}`}>
                      {SCHOOL_ICONS[s] || ""} {s}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] text-primary font-heading font-bold uppercase tracking-wider">Nível</p>
                <div className="flex flex-wrap gap-1">
                  {LEVELS.map(l => (
                    <button key={l} onClick={() => setLevelFilter(l)}
                      className={`text-[10px] px-2.5 py-1 rounded-full border transition-all cursor-pointer ${levelFilter === l ? "bg-primary text-background border-primary font-bold" : "border-primary/20 text-muted-foreground hover:border-primary/50 hover:text-foreground bg-card/25"}`}>
                      {l === "Truque" ? " Truque" : l}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] text-primary font-heading font-bold uppercase tracking-wider">Classe</p>
                <div className="flex flex-wrap gap-1">
                  {CLASSES_FILTER.map(c => (
                    <button key={c} onClick={() => setClassFilter(c)}
                      className={`text-[10px] px-2.5 py-1 rounded-full border transition-all cursor-pointer ${classFilter === c ? "bg-primary text-background border-primary font-bold" : "border-primary/20 text-muted-foreground hover:border-primary/50 hover:text-foreground bg-card/25"}`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main content — centered container split */}
      <main className="max-w-6xl mx-auto w-full flex-1 flex flex-col md:flex-row gap-6 overflow-hidden relative px-4 md:px-6 py-6 z-10 md:my-4 md:rounded-2xl md:border md:border-primary/15 md:bg-background/32 md:shadow-[0_24px_70px_rgba(0,0,0,.48)]">
        {/* LEFT: Spell list — independently scrollable */}
        <div
          ref={listRef}
          className="flex-1 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-primary/20 hover:scrollbar-thumb-primary/40 pr-1"
          style={{ maxWidth: selected ? "58%" : "100%" }}
        >
          <div className="space-y-6 pb-6">
            {groupKeys.length === 0 && (
              <div className="text-center py-24 text-muted-foreground bg-card/20 rounded-2xl border border-primary/10">
                <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p className="text-base font-heading font-bold text-primary uppercase">Nenhuma magia encontrada</p>
                <p className="text-xs font-serif italic mt-1">Ajuste os filtros ou purifique sua busca</p>
              </div>
            )}

            {groupKeys.map(groupKey => (
              <div key={groupKey} className="space-y-3">
                {/* Group header */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    {groupKey === "Truques" ? (
                      <Zap className="w-3.5 h-3.5 text-primary" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-primary/40 flex items-center justify-center text-primary font-heading font-bold text-[10px]">
                        {groupKey.split(" ")[1]}
                      </div>
                    )}
                    <span className="text-xs font-heading font-bold text-primary/80 uppercase tracking-widest">
                      {groupKey}
                    </span>
                  </div>
                  <div className="flex-1 h-px bg-primary/15" />
                  <span className="text-[10px] font-serif italic text-muted-foreground">{grouped[groupKey].length}</span>
                </div>

                {/* Spell cards */}
                <div className="space-y-2.5">
                  {grouped[groupKey].map(spell => {
                    const isSelected = selected?.id === spell.id;
                    const sColors = SCHOOL_COLORS[spell.school];
                    return (
                      <div
                        key={spell.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelected(isSelected ? null : spell)}
                        onKeyDown={e => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelected(isSelected ? null : spell);
                          }
                        }}
                        className={`w-full text-left rounded-xl border transition-all duration-200 group relative overflow-hidden cursor-pointer ${
                          isSelected
                            ? "border-primary bg-primary/5 shadow-md shadow-primary/5"
                            : "border-primary/15 bg-card/80 hover:border-primary/45 hover:bg-card/95"
                        }`}
                      >
                        {/* Active indicator */}
                        {isSelected && (
                          <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary rounded-l-xl" />
                        )}
                        <div className="px-4 py-3 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5 min-w-0 flex-1">
                            <LevelBadge level={spell.level} size="sm" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`font-heading font-bold text-sm tracking-wide transition-colors ${isSelected ? "text-primary" : "text-foreground group-hover:text-primary/95"}`}>
                                  {spell.name}
                                </span>
                                {spell.ritual && (
                                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded border border-amber-400/20 text-amber-400/90 bg-amber-400/5 uppercase tracking-wider">Ritual</span>
                                )}
                                {spell.concentration && (
                                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded border border-cyan-400/20 text-cyan-400/90 bg-cyan-400/5 uppercase tracking-wider">Conc.</span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 mt-1">
                                <span className={`text-[10px] px-2 py-0.5 rounded-full border leading-none ${sColors?.badge || "text-muted-foreground"}`}>
                                  {SCHOOL_ICONS[spell.school]} {spell.school}
                                </span>
                                <span className="text-[10px] text-muted-foreground font-serif italic">{spell.castingTime}</span>
                                <span className="text-[10px] text-muted-foreground font-serif italic hidden sm:inline">• {spell.range}</span>
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={e => toggleFav(spell.slug, e)}
                            className={`transition-all shrink-0 p-1.5 rounded-full hover:bg-primary/5 cursor-pointer ${favorites.includes(spell.slug) ? "text-yellow-400" : "text-muted-foreground/30 hover:text-yellow-400"}`}
                          >
                            <Star className={`w-4 h-4 ${favorites.includes(spell.slug) ? "fill-current" : ""}`} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: Detail panel — styled as a beautiful card inside the main grid */}
        <div
          className={`transition-all duration-300 overflow-hidden ${
            selected ? "w-[42%] min-w-[340px] border border-primary/20 rounded-2xl bg-card/90 backdrop-blur-md flex flex-col" : "w-0"
          }`}
        >
          {selected && (
            <div className="h-full flex flex-col overflow-hidden">
              {/* Detail header */}
              <div
                className="px-5 pt-5 pb-4 border-b border-primary/25 shrink-0"
                style={{ background: schoolStyle ? `linear-gradient(135deg, ${schoolStyle.accent}08 0%, transparent 60%)` : undefined }}
              >
                <div className="flex items-start gap-3.5">
                  <LevelBadge level={selected.level} size="lg" />
                  <div className="flex-1 min-w-0">
                    <h2 className="text-lg font-heading font-black text-primary leading-tight uppercase tracking-wide">{selected.name}</h2>
                    <p className="text-xs text-muted-foreground mt-1 font-serif italic">{selected.original}</p>
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {selected.school && (
                        <span className={`text-[10px] px-2.5 py-0.5 rounded-full border ${SCHOOL_COLORS[selected.school]?.badge || ""}`}>
                          {SCHOOL_ICONS[selected.school]} {selected.school}
                        </span>
                      )}
                      {selected.ritual && (
                        <span className="text-[10px] px-2.5 py-0.5 rounded-full border border-amber-400/20 text-amber-400 bg-amber-400/5 font-bold uppercase tracking-wider">Ritual</span>
                      )}
                      {selected.concentration && (
                        <span className="text-[10px] px-2.5 py-0.5 rounded-full border border-cyan-400/20 text-cyan-400 bg-cyan-400/5 font-bold uppercase tracking-wider">Concentração</span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => setSelected(null)}
                    className="text-muted-foreground hover:text-foreground transition-colors p-1.5 rounded-full hover:bg-primary/10 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Detail body — scrolls independently inside the card */}
              <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-primary/20 hover:scrollbar-thumb-primary/40">
                <div className="p-5 space-y-5">
                  {/* Quick stats grid */}
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { icon: <Clock className="w-3.5 h-3.5" />, label: "Tempo de Conjuração", value: selected.castingTime },
                      { icon: <Target className="w-3.5 h-3.5" />, label: "Alcance", value: selected.range },
                      { icon: <Hourglass className="w-3.5 h-3.5" />, label: "Duração", value: selected.duration },
                      { icon: <Globe className="w-3.5 h-3.5" />, label: "Componentes", value: selected.components },
                    ].map(({ icon, label, value }) => (
                      <div key={label} className="bg-background/40 rounded-xl p-2.5 border border-primary/10">
                        <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
                          {icon}
                          <span className="text-[10px] uppercase font-heading tracking-wider font-bold">{label}</span>
                        </div>
                        <p className="text-xs font-medium text-foreground leading-tight">{value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Classes */}
                  {selected.classes.length > 0 && (
                    <div>
                      <p className="text-[10px] text-primary font-heading font-bold uppercase tracking-wider mb-2">Classes</p>
                      <div className="flex flex-wrap gap-1.5">
                        {selected.classes.map((c: string) => (
                          <span key={c} className="text-[10px] px-2.5 py-1 bg-primary/10 border border-primary/20 rounded-full text-primary font-bold">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Description */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-[10px] text-primary font-heading font-bold uppercase tracking-wider">Descrição</p>
                      {!selected.hasTranslation && (
                        <span className="text-xs text-amber-400/70 flex items-center gap-1 font-serif italic">
                          <Globe className="w-3 h-3" /> Em inglês
                        </span>
                      )}
                    </div>
                    <div className="space-y-3.5">
                      {selected.description.split("\n").map((para: string, i: number) => (
                        <p key={i} className="text-xs text-foreground/85 leading-relaxed font-serif text-left">
                          {para}
                        </p>
                      ))}
                    </div>
                  </div>

                  {/* Tip box */}
                  <div className="bg-primary/5 border border-primary/15 rounded-xl p-4">
                    <p className="text-[10px] text-primary font-heading font-bold mb-1.5 flex items-center gap-1.5 uppercase tracking-wider">
                      <span></span> Dica de Biblioteca
                    </p>
                    <p className="text-xs text-foreground/80 leading-relaxed font-serif italic text-left">
                      {selected.level === 0
                        ? `${selected.name.split(' (')[0]} é um truque — pode ser lançado à vontade, sem gastar espaço de magia!`
                        : `Magia do círculo ${selected.level} da escola de ${selected.school}. Disponível para: ${selected.classes.join(", ") || "qualquer classe"}.`
                      }
                    </p>
                  </div>

                  {/* Favorite button */}
                  <button
                    onClick={() => toggleFav(selected.slug)}
                    className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border transition-all font-heading font-bold text-xs uppercase tracking-wider cursor-pointer ${
                      favorites.includes(selected.slug)
                        ? "bg-yellow-400/10 border-yellow-400/40 text-yellow-400"
                        : "border-primary/20 text-muted-foreground hover:border-primary/45 hover:text-primary"
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${favorites.includes(selected.slug) ? "fill-current" : ""}`} />
                    {favorites.includes(selected.slug) ? "Nos Favoritos" : "Adicionar aos Favoritos"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Mobile: Bottom sheet for selected spell */}
      {selected && (
        <div className="lg:hidden fixed inset-x-0 bottom-0 z-50 bg-card/95 backdrop-blur-xl border-t border-primary/30 max-h-[60vh] overflow-y-auto">
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="font-heading font-bold text-primary">{selected.name}</h2>
                <p className="text-xs text-muted-foreground italic">{selected.original}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-muted-foreground hover:text-foreground p-1.5 rounded-full hover:bg-primary/10 transition-colors cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {[
                { label: "Tempo", value: selected.castingTime },
                { label: "Alcance", value: selected.range },
                { label: "Duração", value: selected.duration },
                { label: "Componentes", value: selected.components },
              ].map(({ label, value }) => (
                <div key={label} className="bg-background/50 rounded-lg p-2 border border-primary/10 text-xs">
                  <p className="text-muted-foreground">{label}</p>
                  <p className="text-foreground font-medium mt-0.5">{value}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-foreground/85 leading-relaxed text-left font-serif">{selected.description}</p>
          </div>
        </div>
      )}
    </div>
  );
}
