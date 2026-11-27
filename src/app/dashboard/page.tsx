/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import { 
  BookOpen, ScrollText, 
  Plus, LogOut, Search, ChevronRight, Sparkles, Trash2,
  Volume2, VolumeX
} from "lucide-react";
import { generateRandomCharacterPayload } from "@/lib/rules/characterBuilder";
import { getRacePresetImage } from "@/utils/racePresets";
import { DndChatbot } from "@/components/DndChatbot";
import { OptimizedLoopVideo } from "@/components/OptimizedLoopVideo";
import { GrimoireCard, GrimoireButton, ActionBadge, EmptyState, LoadingSkeleton } from "@/components/ui/grimoire";
import { CodexMark } from "@/components/brand/CodexMark";
import { DiceRoller3D } from "@/components/dashboard/DiceRoller3D";
import { TacticalBoardPreview } from "@/components/dashboard/TacticalBoardPreview";
import { CampaignsPanel } from "@/components/dashboard/CampaignsPanel";

// Class details for visual themes
const CLASS_THEMES: Record<string, { gradient: string; accent: string; image?: string; quote: string }> = {
  "Guerreiro": { gradient: "from-slate-900 via-zinc-950 to-zinc-900", accent: "#94a3b8", image: "/class_guerreiro.png", quote: "Aço frio e determinação pura silenciam qualquer feitiço." },
  "Mago": { gradient: "from-teal-950 via-zinc-950 to-zinc-900", accent: "#3b82f6", image: "/class_mago_1782020893172.png", quote: "O universo não passa de uma equação mágica aguardando solução." },
  "Clérigo": { gradient: "from-stone-900 via-zinc-950 to-zinc-900", accent: "#eab308", image: "/class_clerigo.png", quote: "Pela fé sou o escudo divino que ergue os justos e bane o mal." },
  "Bárbaro": { gradient: "from-stone-900 via-zinc-950 to-zinc-900", accent: "#ef4444", image: "/class_barbaro.png", quote: "Na fúria encontro a clareza. Na batalha, a libertação." },
  "Bardo": { gradient: "from-stone-900 via-zinc-950 to-zinc-900", accent: "#a855f7", image: "/class_bardo.png", quote: "As palavras moldam o destino; minhas canções moldam a realidade." },
  "Paladino": { gradient: "from-stone-900 via-zinc-950 to-zinc-900", accent: "#fbbf24", image: "/class_paladino.png", quote: "Meu juramento é minha armadura, e minha lâmina é a justiça divina." },
  "Ladino": { gradient: "from-stone-900 via-zinc-950 to-zinc-900", accent: "#6b7280", image: "/class_ladino.png", quote: "As sombras me protegem, o silêncio me guia, a precisão decide." },
  "Druida": { gradient: "from-teal-950 via-zinc-950 to-zinc-900", accent: "#22c55e", image: "/class_druida.png", quote: "O sussurro da floresta responde ao meu chamado; a natureza é minha força." },
  "Feiticeiro": { gradient: "from-stone-900 via-zinc-950 to-zinc-900", accent: "#8b5cf6", image: "/class_feiticeiro.png", quote: "A magia não é um estudo. É o fogo que queima em minhas veias." },
  "Bruxo": { gradient: "from-stone-900 via-zinc-950 to-zinc-900", accent: "#6366f1", image: "/class_bruxo.png", quote: "Pactos selados no escuro trazem poderes inacreditáveis... por um preço." },
  "Monge": { gradient: "from-stone-900 via-zinc-950 to-zinc-900", accent: "#f59e0b", image: "/class_monge.png", quote: "A mente quieta canaliza o Ki; o punho firme quebra a montanha." },
  "Patrulheiro": { gradient: "from-stone-900 via-zinc-950 to-zinc-900", accent: "#10b981", image: "/class_patrulheiro.png", quote: "Nenhuma trilha é desconhecida, nenhuma presa escapa do meu arco." },
  "Artífice": { gradient: "from-cyan-950 via-zinc-950 to-zinc-900", accent: "#06b6d4", image: "/class_artifice.png", quote: "A magia não é um mistério intocável; é uma engrenagem esperando pelas ferramentas certas." }
};

function CharacterList({ router, search, setSearch }: { router: any; search: string; setSearch: (v: string) => void }) {
  const [characters, setCharacters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchCharacters = async () => {
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData?.user) return;

      const { data, error } = await supabase
        .from("characters")
        .select("*")
        .eq("user_id", authData.user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setCharacters(data || []);
    } catch (e) {
      console.error("Erro ao buscar heróis:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // A leitura inicial sincroniza a lista local com a fonte persistida.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCharacters();
  }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (deleteConfirmId !== id) {
      setDeleteConfirmId(id);
      return;
    }

    try {
      const { error } = await supabase
        .from("characters")
        .delete()
        .eq("id", id);
      if (error) throw error;
      setCharacters(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      console.error("Falha ao banir herói do tomo.", err);
    } finally {
      setDeleteConfirmId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return characters.filter(c => {
      const nameStr = c.name?.toLowerCase() || "";
      const raceStr = c.race?.toLowerCase() || "";
      const classStr = (c.char_class || c.class_name || "").toLowerCase();
      return nameStr.includes(q) || raceStr.includes(q) || classStr.includes(q);
    });
  }, [characters, search]);

  const { totalLendas, nivelMedio, favoriteClass } = useMemo(() => {
    const total = characters.length;
    const nivel = total > 0 
      ? Math.round(characters.reduce((acc, char) => acc + (char.level || 1), 0) / total)
      : 0;
    
    const classCounts: Record<string, number> = {};
    characters.forEach(char => {
      const cls = char.char_class || char.class_name || "Guerreiro";
      classCounts[cls] = (classCounts[cls] || 0) + 1;
    });
    
    let favClass = "Nenhuma";
    let maxCount = 0;
    Object.entries(classCounts).forEach(([cls, count]) => {
      if (count > maxCount) {
        maxCount = count;
        favClass = cls;
      }
    });

    return { totalLendas: total, nivelMedio: nivel, favoriteClass: favClass };
  }, [characters]);

  if (loading) {
    return <LoadingSkeleton variant="card" count={2} />;
  }

  if (characters.length === 0) {
    return (
      <EmptyState
        title="O Tomo de Heróis está Vazio"
        description="Nenhuma lenda foi inscrita neste códice ainda. Comece criando seu primeiro protagonista de RPG."
        icon={<ScrollText className="w-8 h-8 text-primary/60" />}
        action={
          <GrimoireButton variant="primary" onClick={() => router.push("/characters/new")}>
            <Plus className="w-4 h-4" /> Criar Protagonista
          </GrimoireButton>
        }
      />
    );
  }

  return (
    <div className="space-y-10">
      {/* 1. Continuar Aventura (Herói mais recente) */}
      {filtered.length > 0 && !search && (
        <div className="space-y-4">
          <div className="flex items-end justify-between border-b border-primary/15 pb-3">
            <div>
              <span className="text-[8px] font-bold uppercase tracking-[0.24em] text-accent">Última jornada</span>
              <h3 className="mt-1 text-lg font-heading font-black text-white uppercase tracking-wider">Continuar aventura</h3>
            </div>
            <ActionBadge variant="emerald">Ficha ativa</ActionBadge>
          </div>
          <GrimoireCard
            variant="elevated"
            className="group relative min-h-[260px] overflow-hidden border-primary/25 bg-[#081c1a] shadow-[0_24px_70px_rgba(0,0,0,.35)]"
          >
            {CLASS_THEMES[filtered[0].char_class || filtered[0].class_name || "Guerreiro"]?.image && (
              <div
                className="absolute inset-y-0 right-0 w-full bg-cover bg-[center_18%] opacity-60 transition-all duration-1000 group-hover:scale-[1.025] group-hover:opacity-75 sm:w-[54%]"
                style={{ backgroundImage: `url(${CLASS_THEMES[filtered[0].char_class || filtered[0].class_name || "Guerreiro"].image})` }}
              />
            )}
            <div className="absolute inset-0 bg-[linear-gradient(90deg,#081c1a_0%,#081c1a_47%,rgba(8,28,26,.7)_62%,rgba(8,28,26,.08)_100%)]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#081c1a] via-[#081c1a]/45 to-transparent sm:hidden" />

            <div className="relative z-10 flex min-h-[250px] max-w-xl flex-col justify-end p-6 sm:justify-center sm:p-8">
              <div className="flex items-center gap-4">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-primary/35 bg-background-subtle shadow-xl">
                  <Image
                    src={filtered[0].image_url || getRacePresetImage(filtered[0].race) || "/portrait-placeholder.png"}
                    alt={`Retrato de ${filtered[0].name}`}
                    fill
                    sizes="64px"
                    unoptimized
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-primary">{filtered[0].race}</span>
                    <ActionBadge variant="purple" size="sm">Nível {filtered[0].level || 1}</ActionBadge>
                  </div>
                  <h4 className="mt-1 truncate font-heading text-2xl font-black uppercase leading-tight text-white sm:text-3xl">{filtered[0].name}</h4>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-accent">
                    {filtered[0].char_class || filtered[0].class_name || "Guerreiro"}
                  </p>
                </div>
              </div>
              <p className="mt-5 max-w-md border-l border-primary/35 pl-4 text-xs italic leading-6 text-[#b9b3a2]">
                “{CLASS_THEMES[filtered[0].char_class || filtered[0].class_name || "Guerreiro"]?.quote || "Toda lenda começa com uma escolha."}”
              </p>
              <GrimoireButton variant="primary" size="sm" className="mt-5 w-fit shadow-none" onClick={() => router.push(`/characters/${filtered[0].id}`)}>
                Abrir ficha <ChevronRight className="w-3.5 h-3.5" />
              </GrimoireButton>
            </div>
          </GrimoireCard>
        </div>
      )}

      {/* 2. Todos os Personagens */}
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-border pb-1">
          <h3 className="text-xs font-heading font-bold text-primary/70 uppercase tracking-widest text-left">
            Seus Personagens
          </h3>
          {filtered.length > 0 && (
            <span className="text-[10px] text-text-muted font-mono">{filtered.length} encontrados</span>
          )}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="Nenhum herói encontrado"
            description="Não encontramos nenhuma lenda com os critérios pesquisados no tomo."
            action={
              <GrimoireButton variant="outline" size="sm" onClick={() => setSearch("")}>
                Limpar Busca
              </GrimoireButton>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filtered.map(char => {
              const charClass = char.char_class || char.class_name || "Guerreiro";
              const theme = CLASS_THEMES[charClass] || CLASS_THEMES["Guerreiro"];
              
              return (
                <GrimoireCard
                  key={char.id}
                  variant="default"
                  className="group flex min-h-[230px] flex-col justify-between overflow-hidden border-primary/15 bg-[#0a1d1b] p-5 transition-all hover:border-primary/40"
                >
                  {theme.image && (
                    <div
                      className="pointer-events-none absolute inset-y-0 right-0 w-[52%] bg-cover bg-[center_20%] opacity-55 transition-all duration-700 group-hover:scale-105 group-hover:opacity-70"
                      style={{ backgroundImage: `url(${theme.image})` }}
                    />
                  )}
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,#0a1d1b_0%,#0a1d1b_52%,rgba(10,29,27,.66)_70%,rgba(10,29,27,.08)_100%)]" />

                  <div className="relative z-10 flex items-start justify-between gap-4 text-left">
                    <div className="min-w-0 pt-1">
                      <span className="text-[9px] text-primary font-bold uppercase tracking-[0.18em]">{char.race}</span>
                      <h4 className="mt-1 truncate text-xl font-heading font-black uppercase text-white group-hover:text-primary transition-colors leading-tight">
                        {char.name}
                      </h4>
                      <p className="mt-3 line-clamp-3 max-w-[16rem] text-[10px] italic leading-5 text-[#aba596]">
                        “{theme.quote}”
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <div className="relative h-20 w-16 overflow-hidden rounded-xl border border-primary/30 bg-background-subtle shadow-lg">
                        <Image
                          src={char.image_url || getRacePresetImage(char.race) || "/portrait-placeholder.png"}
                          alt={`Retrato de ${char.name}`}
                          fill
                          sizes="64px"
                          unoptimized
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <ActionBadge variant="purple" size="sm">Nível {char.level || 1}</ActionBadge>
                    </div>
                  </div>

                  <div className="relative z-10 mt-5 flex items-center justify-between border-t border-white/10 pt-3">
                    <span className="text-[10px] text-primary font-heading uppercase font-bold tracking-wider">
                      {charClass}
                    </span>

                    <div className="flex items-center gap-2">
                      {deleteConfirmId === char.id ? (
                        <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={(e) => handleDelete(char.id, e)}
                            className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-danger bg-danger/10 border border-danger/20 rounded hover:bg-danger/25 transition-all cursor-pointer"
                          >
                            Confirmar
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(null); }}
                            className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-text-secondary hover:text-foreground rounded transition-colors cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={(e) => handleDelete(char.id, e)}
                          className="p-1.5 text-text-muted hover:text-danger hover:bg-danger/10 rounded-lg transition-all cursor-pointer"
                          title="Banir lenda do tomo"
                          aria-label={`Deletar personagem ${char.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      
                      <GrimoireButton variant="ghost" size="sm" className="h-7 px-2 text-[9px] font-heading uppercase" onClick={() => router.push(`/characters/${char.id}`)}>
                        Abrir Tomo
                      </GrimoireButton>
                    </div>
                  </div>
                </GrimoireCard>
              );
            })}

            {/* Quick Inscribe Card */}
            <button
              type="button"
              onClick={() => router.push("/characters/new")}
              className="group relative min-h-[230px] overflow-hidden rounded-xl border border-dashed border-primary/25 bg-surface/20 p-6 transition-all hover:border-primary/55 hover:bg-primary/5"
            >
              <Image src="/class_guerreiro.png" alt="" fill sizes="400px" className="object-cover object-top opacity-[0.08] grayscale transition-all duration-700 group-hover:scale-105 group-hover:opacity-[0.15]" />
              <span className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
              <span className="relative z-10 flex h-full min-h-[180px] flex-col items-center justify-center text-center">
                <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary transition-transform group-hover:scale-110"><Plus className="h-5 w-5" /></span>
                <span className="font-heading text-xs font-bold uppercase tracking-widest text-primary">Inscrever nova lenda</span>
                <span className="mt-2 max-w-[13rem] text-[10px] leading-5 text-text-muted">Comece uma nova ficha pelo fluxo guiado.</span>
              </span>
            </button>
          </div>
        )}
      </div>

      {/* 3. Estatísticas Compactas do Tomo */}
      {totalLendas > 0 && (
        <div className="pt-4 border-t border-border/80 space-y-3">
          <h3 className="text-xs font-heading font-bold text-primary/70 uppercase tracking-widest text-left">
            Estatísticas do Tomo
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            <GrimoireCard className="p-3.5 flex flex-col justify-center text-left bg-surface/50 border-border/60">
              <span className="text-[9px] text-text-secondary uppercase font-bold tracking-widest block">Lendas Inscritas</span>
              <span className="text-xl md:text-2xl font-heading font-black text-white">{totalLendas}</span>
            </GrimoireCard>
            <GrimoireCard className="p-3.5 flex flex-col justify-center text-left bg-surface/50 border-border/60">
              <span className="text-[9px] text-text-secondary uppercase font-bold tracking-widest block">Nível Médio</span>
              <span className="text-xl md:text-2xl font-heading font-black text-white">{nivelMedio}</span>
            </GrimoireCard>
            <GrimoireCard className="p-3.5 flex flex-col justify-center text-left bg-surface/50 border-border/60">
              <span className="text-[9px] text-text-secondary uppercase font-bold tracking-widest block">Classe Favorita</span>
              <span className="text-xs md:text-sm font-heading font-black text-primary truncate uppercase mt-0.5"> {favoriteClass}</span>
            </GrimoireCard>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [username, setUsername] = useState("Aventureiro");
  const [search, setSearch] = useState("");

  // Music Player States
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const toggleMusic = () => {
    window.dispatchEvent(new Event("codex-music-toggle"));
  };

  useEffect(() => {
    const syncMusicStatus = (event: Event) => {
      const detail = (event as CustomEvent<{ playing: boolean }>).detail;
      setIsMusicPlaying(Boolean(detail?.playing));
    };

    window.addEventListener("codex-music-status", syncMusicStatus);
    window.dispatchEvent(new Event("codex-music-request-status"));
    return () => window.removeEventListener("codex-music-status", syncMusicStatus);
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error || !user) {
        router.push("/login");
        return;
      }
      
      const metaUsername = user.user_metadata?.username;
      const emailPrefix = user.email ? user.email.split("@")[0] : "Aventureiro";
      
      const { data: profile } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", user.id)
        .single();

      setUsername(profile?.username || metaUsername || emailPrefix);
    };

    checkAuth();
  }, [router]);

  const generateRandomCharacter = async () => {
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData?.user) return;
      
      const newChar = generateRandomCharacterPayload(authData.user.id);
      
      const { data, error } = await supabase.from("characters").insert([newChar]).select();
      if (error) throw error;
      
      if (data && data[0]) {
        router.push(`/characters/${data[0].id}`);
      }
    } catch (e: any) {
      alert("Falha ao gerar herói: " + e.message);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const quickActions = [
    {
      icon: <Plus className="h-4 w-4" />,
      label: "Novo herói",
      description: "Criação guiada completa",
      image: "/class_paladino.png",
      action: () => router.push("/characters/new"),
    },
    {
      icon: <BookOpen className="h-4 w-4" />,
      label: "Grimório",
      description: "Magias e referências",
      image: "/class_mago_1782020893172.png",
      action: () => router.push("/spellbook"),
    },
    {
      icon: <Sparkles className="h-4 w-4" />,
      label: "Herói aleatório",
      description: "Uma ficha pronta para jogar",
      image: "/race_humano_1782020866277.png",
      action: generateRandomCharacter,
    },
  ];

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background font-sans text-left">
      <div className="pointer-events-none absolute inset-0 opacity-[0.025] bg-rune-pattern" />

      {/* Atmospheric Glow Orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full pointer-events-none opacity-40 select-none"
        style={{ background: "radial-gradient(circle, rgba(15,163,127,0.06) 0%, transparent 70%)", filter: "blur(50px)" }} />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full pointer-events-none opacity-30 select-none"
        style={{ background: "radial-gradient(circle, rgba(201,168,76,0.04) 0%, transparent 70%)", filter: "blur(60px)" }} />

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-primary/15 bg-[#03100f]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 md:px-8">
          <div className="flex items-center gap-3 select-none">
            <div className="relative flex h-10 w-10 items-center justify-center text-primary drop-shadow-[0_0_16px_rgba(201,168,76,.22)]">
              <CodexMark className="h-10 w-10" />
            </div>
            <div>
              <h1 className="text-sm font-heading font-black tracking-[0.16em] text-primary">CODEX D20</h1>
              <span className="hidden text-[8px] font-bold uppercase tracking-[0.22em] text-text-muted sm:block">Tomo de campanha</span>
            </div>
          </div>

          <nav className="hidden items-center gap-1 rounded-lg border border-border bg-surface/50 p-1 md:flex" aria-label="Navegação do dashboard">
            <button type="button" className="rounded-md bg-primary/10 px-4 py-2 text-[9px] font-bold uppercase tracking-[0.16em] text-primary">Heróis</button>
            <button type="button" onClick={() => router.push("/spellbook")} className="rounded-md px-4 py-2 text-[9px] font-bold uppercase tracking-[0.16em] text-text-secondary transition-colors hover:bg-white/5 hover:text-white">Grimório</button>
            <button type="button" onClick={() => router.push("/characters/new")} className="rounded-md px-4 py-2 text-[9px] font-bold uppercase tracking-[0.16em] text-text-secondary transition-colors hover:bg-white/5 hover:text-white">Criar personagem</button>
          </nav>

          {/* Actions panel */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleMusic}
              className={`p-2 rounded-lg transition-all border cursor-pointer ${
                isMusicPlaying 
                  ? 'text-primary border-primary/40 bg-primary/10 shadow-[0_0_15px_rgba(201,168,76,0.2)]' 
                  : 'text-text-secondary border-transparent hover:text-primary hover:border-primary/20 hover:bg-surface-interactive'
              }`}
              title={isMusicPlaying ? "Pausar música" : "Tocar música ambiente"}
              aria-label={isMusicPlaying ? "Pausar música" : "Tocar música ambiente"}
            >
              {isMusicPlaying ? <Volume2 className="w-4 h-4 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
            </button>
            
            <span className="hidden text-[#e8dfc0] font-heading font-bold text-[10px] tracking-wider border border-border rounded-full px-3 py-1.5 bg-surface select-none sm:inline-flex">
               {username}
            </span>

            <button 
              onClick={handleLogout} 
              className="p-2 text-text-secondary hover:text-primary rounded-lg transition-colors border border-transparent hover:border-border hover:bg-surface-interactive cursor-pointer"
              title="Sair do Códice"
              aria-label="Sair do Códice"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 animate-slide-up flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
        
        <section className="codex-panel overflow-hidden">
          <div className="grid md:grid-cols-[minmax(0,.95fr)_minmax(400px,1.05fr)]">
            <div className="order-2 flex min-h-[280px] flex-col justify-center p-7 md:order-1 md:p-9">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-primary" />
                <span className="text-[9px] font-bold uppercase tracking-[0.26em] text-primary">Central do aventureiro</span>
              </div>
              <h2 className="mt-4 max-w-xl font-heading text-3xl font-black uppercase leading-[1.08] text-white md:text-[2.15rem] lg:text-[2.6rem]">
                Sua mesa começa aqui
              </h2>
              <p className="mt-4 max-w-lg text-xs leading-6 text-[#c2bcaa] md:text-sm">
                Bem-vindo, {username}. Retome sua ficha ou prepare os recursos da próxima sessão.
              </p>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <GrimoireButton variant="primary" className="whitespace-nowrap" onClick={() => router.push("/characters/new")}><Plus className="h-4 w-4" /> Criar personagem</GrimoireButton>
                <GrimoireButton variant="secondary" className="whitespace-nowrap" onClick={() => router.push("/spellbook")}><BookOpen className="h-4 w-4 text-primary" /> Abrir grimório</GrimoireButton>
              </div>
            </div>

            <div className="group relative order-1 min-h-[230px] overflow-hidden border-b border-primary/15 bg-black sm:min-h-[280px] md:order-2 md:min-h-[340px] md:border-b-0 md:border-l">
              <OptimizedLoopVideo
                src="/dashboard-bg.mp4"
                className="absolute inset-0"
                videoClassName="object-cover object-center opacity-90 transition-transform duration-[1600ms] group-hover:scale-[1.015]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#061311]/55 via-transparent to-black/10 md:bg-[linear-gradient(90deg,#061311_0%,rgba(6,19,17,.08)_18%,transparent_52%)]" />
              <div className="absolute bottom-4 right-4 rounded-full border border-white/15 bg-black/45 px-3 py-1.5 text-[8px] font-bold uppercase tracking-[0.2em] text-white/80 backdrop-blur-md">
                Cerco dos goblins
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="dashboard-actions-title" className="space-y-3">
          <div className="flex items-end justify-between border-b border-primary/15 pb-2.5">
            <div>
              <span className="text-[8px] font-bold uppercase tracking-[0.22em] text-accent">Acesso direto</span>
              <h2 id="dashboard-actions-title" className="mt-1 font-heading text-sm font-black uppercase tracking-wider text-white">O que deseja fazer?</h2>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {quickActions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={action.action}
                className="group relative min-h-[104px] overflow-hidden rounded-xl border border-primary/15 bg-[#0a1d1b] p-5 text-left shadow-[0_12px_30px_rgba(0,0,0,.18)] transition-all hover:-translate-y-0.5 hover:border-primary/50"
              >
                <Image src={action.image} alt="" fill sizes="420px" className="object-cover object-[center_22%] opacity-[0.32] transition-all duration-700 group-hover:scale-105 group-hover:opacity-[0.42]" />
                <span className="absolute inset-0 bg-[linear-gradient(90deg,#0a1d1b_0%,rgba(10,29,27,.94)_54%,rgba(10,29,27,.28)_100%)]" />
                <span className="relative z-10 flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-black/30 text-primary shadow-inner">{action.icon}</span>
                  <span className="min-w-0">
                    <span className="block font-heading text-[11px] font-bold uppercase tracking-wider text-white">{action.label}</span>
                    <span className="mt-1.5 block truncate text-[9px] text-[#8f948c]">{action.description}</span>
                  </span>
                  <ChevronRight className="ml-auto h-3.5 w-3.5 text-primary/60 transition-transform group-hover:translate-x-1" />
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Action Panel & Search bar */}
        <section className="codex-grid items-start">
          
          {/* Main Area: Character List & Stats */}
          <div className="col-span-12 space-y-7 lg:col-span-8">
            
            {/* Search Input bar (Mapeada para cima dos heróis) */}
            <div className="flex flex-col gap-3 border-b border-primary/15 pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="text-[8px] font-bold uppercase tracking-[0.24em] text-accent">Arquivo pessoal</span>
                <h2 className="mt-1 font-heading text-xl font-black uppercase text-white">Tomo de heróis</h2>
              </div>
              <label className="relative block w-full sm:max-w-sm">
                <span className="sr-only">Buscar personagem</span>
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
                <input
                  placeholder="Nome, raça ou classe"
                  className="input-codex py-2.5 pl-9 text-xs"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </label>
            </div>

            <CharacterList router={router} search={search} setSearch={setSearch} />
          </div>

          {/* Sidebar Area: Dice Roller & Campaigns */}
          <aside className="col-span-12 space-y-7 lg:col-span-4">
            {/* Dice Roller Oráculo */}
            <DiceRoller3D />

            {/* Campanhas Online & Mesas Realtime */}
            <CampaignsPanel />

            <div className="space-y-3">
              <h3 className="text-xs font-heading font-bold text-primary/70 uppercase tracking-widest text-left">Mesa de jogo</h3>
              <TacticalBoardPreview />
            </div>

          </aside>

        </section>
      </main>

      <DndChatbot />
    </div>
  );
}
