"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Dices,
  Menu,
  ScrollText,
  Shield,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { ActionBadge, GrimoireButton } from "@/components/ui/grimoire";
import { OptimizedLoopVideo } from "@/components/OptimizedLoopVideo";

const HEROES = [
  {
    name: "Guerreiro",
    role: "Mestre de armas",
    image: "/class_guerreiro.png",
    accent: "#c9a84c",
    description: "Resistência, domínio marcial e liberdade para construir qualquer estilo de combate.",
  },
  {
    name: "Mago",
    role: "Erudito arcano",
    image: "/class_mago_1782020893172.png",
    accent: "#67d4ca",
    description: "Um repertório amplo de magias para resolver confrontos, mistérios e exploração.",
  },
  {
    name: "Clérigo",
    role: "Canalizador divino",
    image: "/class_clerigo.png",
    accent: "#e5c873",
    description: "Proteção, cura e poder sagrado moldados pelo domínio e pela fé do personagem.",
  },
  {
    name: "Druida",
    role: "Guardião primordial",
    image: "/class_druida.png",
    accent: "#6eb867",
    description: "Magia natural, transformação e controle do campo para quem prefere versatilidade.",
  },
  {
    name: "Ladino",
    role: "Especialista preciso",
    image: "/class_ladino.png",
    accent: "#a28bbf",
    description: "Perícias excepcionais, mobilidade e ataques decisivos executados no momento certo.",
  },
  {
    name: "Paladino",
    role: "Campeão juramentado",
    image: "/class_paladino.png",
    accent: "#f0bd57",
    description: "Defesa, presença e poder divino unidos a um juramento que orienta toda a jornada.",
  },
] as const;

const PRODUCT_VIEWS = [
  {
    id: "ficha",
    label: "Ficha em jogo",
    eyebrow: "Controle de sessão",
    title: "Tudo que muda durante a aventura, em um só painel",
    description:
      "Vida, condições, ataques, recursos, descansos, equipamentos e magias permanecem organizados enquanto os cálculos acompanham cada alteração.",
    video: "/videos/ficha_de_personagem.mp4",
    poster: "/codex_hero_banner_1782020844404.png",
    action: "Criar personagem",
    route: "/characters/new",
    features: ["Cálculos automáticos", "Ações rápidas de combate", "Recursos e condições"],
  },
  {
    id: "grimorio",
    label: "Grimório",
    eyebrow: "Consulta sem interrupção",
    title: "As magias da campanha ficam ao alcance da mesa",
    description:
      "Pesquise por nome, círculo, escola e classe. Leia alcance, componentes, duração e descrição sem abandonar a sessão.",
    video: "/grimorio.mp4",
    poster: "/class_mago_1782020893172.png",
    action: "Abrir grimório",
    route: "/spellbook",
    features: ["Busca em português", "Filtros por classe", "Detalhes completos"],
  },
] as const;

const BENEFITS = [
  {
    icon: ScrollText,
    number: "01",
    title: "Criação guiada",
    description: "Raça, classe, antecedente, atributos, perícias, magias e identidade conectados em um fluxo único.",
  },
  {
    icon: Shield,
    number: "02",
    title: "Regras aplicadas",
    description: "Bônus, proficiências, CA, ataques e recursos são calculados a partir das escolhas do personagem.",
  },
  {
    icon: BookOpen,
    number: "03",
    title: "Consulta integrada",
    description: "Informações de jogo aparecem junto da decisão, reduzindo a necessidade de procurar em outras abas.",
  },
  {
    icon: Dices,
    number: "04",
    title: "Mesa mais fluida",
    description: "Rolagens, controle de combate e referências rápidas mantêm o foco na narrativa da sessão.",
  },
] as const;

export default function LandingPage() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedHero, setSelectedHero] = useState(0);
  const [selectedView, setSelectedView] = useState<(typeof PRODUCT_VIEWS)[number]["id"]>("ficha");

  useEffect(() => {
    supabase.auth.getSession().then((result: { data: { session: unknown } }) => {
      if (result.data.session) router.push("/dashboard");
    });
  }, [router]);

  const activeHero = HEROES[selectedHero];
  const activeView = PRODUCT_VIEWS.find((view) => view.id === selectedView) ?? PRODUCT_VIEWS[0];

  const goToAccess = (mode: "login" | "register") => {
    setIsMenuOpen(false);
    router.push(`/${mode}`);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-primary/15 bg-[#03100f]/90 backdrop-blur-xl">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8" aria-label="Navegação principal">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="group flex items-center gap-3 rounded-lg text-left focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Codex D20, página inicial"
          >
            <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden border border-primary/40 bg-primary/10 text-primary shadow-[0_0_24px_rgba(201,168,76,0.12)]">
              <BookOpen className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
              <span className="absolute inset-1 border border-primary/10" aria-hidden="true" />
            </span>
            <span>
              <span className="block font-heading text-sm font-black tracking-[0.16em] text-primary">CODEX D20</span>
              <span className="hidden text-[8px] font-bold uppercase tracking-[0.3em] text-text-muted sm:block">Companheiro de campanha</span>
            </span>
          </button>

          <div className="hidden items-center gap-8 md:flex">
            <a href="#experiencia" className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-secondary transition-colors hover:text-primary">Experiência</a>
            <a href="#herois" className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-secondary transition-colors hover:text-primary">Classes</a>
            <button type="button" onClick={() => router.push("/spellbook")} className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-secondary transition-colors hover:text-primary">Grimório</button>
          </div>

          <div className="hidden items-center gap-2 md:flex">
            <GrimoireButton variant="ghost" size="sm" onClick={() => goToAccess("login")}>Entrar</GrimoireButton>
            <GrimoireButton variant="primary" size="sm" onClick={() => goToAccess("register")}>
              Começar agora <ArrowRight className="h-3.5 w-3.5" />
            </GrimoireButton>
          </div>

          <button
            type="button"
            className="rounded-lg border border-border bg-surface/60 p-2 text-primary md:hidden"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-expanded={isMenuOpen}
            aria-controls="landing-mobile-menu"
            aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>

        {isMenuOpen && (
          <div id="landing-mobile-menu" className="border-t border-border bg-background-subtle px-4 py-5 md:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-2">
              <a href="#experiencia" onClick={() => setIsMenuOpen(false)} className="rounded-lg px-3 py-3 text-xs font-bold uppercase tracking-wider text-text-secondary hover:bg-surface">Experiência</a>
              <a href="#herois" onClick={() => setIsMenuOpen(false)} className="rounded-lg px-3 py-3 text-xs font-bold uppercase tracking-wider text-text-secondary hover:bg-surface">Classes</a>
              <button type="button" onClick={() => { setIsMenuOpen(false); router.push("/spellbook"); }} className="rounded-lg px-3 py-3 text-left text-xs font-bold uppercase tracking-wider text-text-secondary hover:bg-surface">Grimório</button>
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-border pt-4">
                <GrimoireButton variant="secondary" onClick={() => goToAccess("login")}>Entrar</GrimoireButton>
                <GrimoireButton variant="primary" onClick={() => goToAccess("register")}>Criar conta</GrimoireButton>
              </div>
            </div>
          </div>
        )}
      </header>

      <main>
        <section className="relative isolate min-h-[calc(100svh-4rem)] overflow-hidden border-b border-primary/15">
          <OptimizedLoopVideo
            src="/dashboard-bg.mp4"
            className="absolute inset-0"
            videoClassName="opacity-35"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#03100f_0%,rgba(3,16,15,.92)_42%,rgba(3,16,15,.35)_75%,#03100f_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_35%,rgba(15,163,127,.18),transparent_35%),radial-gradient(circle_at_42%_80%,rgba(201,168,76,.1),transparent_32%)]" />
          <div className="absolute inset-0 opacity-30 bg-rune-pattern" aria-hidden="true" />

          <div className="relative mx-auto grid min-h-[calc(100svh-4rem)] max-w-7xl items-center gap-10 px-4 py-14 md:px-8 lg:grid-cols-12 lg:py-20">
            <div className="z-10 space-y-7 lg:col-span-7">
              <div className="inline-flex items-center gap-2 border border-primary/25 bg-black/25 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.22em] text-primary backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" /> Sistema completo para D&amp;D 5e
              </div>
              <div className="space-y-5">
                <h1 className="max-w-4xl font-heading text-4xl font-black uppercase leading-[1.02] tracking-[0.025em] text-white sm:text-5xl lg:text-7xl">
                  Sua lenda começa no <span className="text-gold-gradient">Codex</span>
                </h1>
                <p className="max-w-2xl font-serif text-sm leading-7 text-[#c8c1ad] md:text-base md:leading-8">
                  Crie personagens, consulte magias, acompanhe o combate e encontre as regras necessárias sem quebrar o ritmo da mesa.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <GrimoireButton variant="primary" size="lg" onClick={() => goToAccess("register")}>
                  Conjurar meu herói <ArrowRight className="h-4 w-4" />
                </GrimoireButton>
                <GrimoireButton variant="secondary" size="lg" onClick={() => router.push("/spellbook")}>
                  <BookOpen className="h-4 w-4 text-primary" /> Consultar grimório
                </GrimoireButton>
              </div>
              <div className="grid max-w-2xl grid-cols-3 divide-x divide-primary/15 border-y border-primary/15 py-4">
                {[
                  ["42", "linhagens"],
                  ["12", "classes"],
                  ["5e", "regras integradas"],
                ].map(([value, label]) => (
                  <div key={label} className="px-3 first:pl-0 sm:px-6 sm:first:pl-0">
                    <strong className="block font-heading text-xl text-primary sm:text-2xl">{value}</strong>
                    <span className="block text-[8px] font-bold uppercase tracking-[0.16em] text-text-muted sm:text-[9px]">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative hidden min-h-[600px] lg:col-span-5 lg:block">
              <div className="absolute inset-6 rotate-3 border border-primary/15 bg-accent/5" />
              <div className="absolute inset-0 overflow-hidden border border-primary/30 bg-black/40 shadow-[0_30px_80px_rgba(0,0,0,.55)]">
                <Image src="/codex_hero_banner_1782020844404.png" alt="Aventureiro do Codex D20" fill priority sizes="40vw" className="object-cover object-center" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#03100f] via-transparent to-black/20" />
                <div className="absolute inset-x-0 bottom-0 p-7">
                  <ActionBadge variant="gold">Tomo de campanha</ActionBadge>
                  <p className="mt-3 font-heading text-xl font-black uppercase text-white">Preparado para a próxima sessão</p>
                  <p className="mt-2 text-xs leading-5 text-text-secondary">Ficha, referências e ferramentas reunidas em uma experiência contínua.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-border bg-[#e8dfc0] text-[#241e15]">
          <div className="mx-auto grid max-w-7xl grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
            {BENEFITS.map(({ icon: Icon, number, title, description }) => (
              <article key={number} className="group relative border-b border-[#241e15]/15 p-7 md:border-r xl:border-b-0 xl:p-9">
                <span className="font-heading text-xs font-black text-[#8a6d24]">{number}</span>
                <Icon className="mt-5 h-6 w-6 text-[#8a6d24] transition-transform duration-300 group-hover:-translate-y-1" />
                <h2 className="mt-5 font-heading text-base font-black uppercase">{title}</h2>
                <p className="mt-3 text-xs leading-6 text-[#514936]">{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="experiencia" className="relative overflow-hidden border-b border-border bg-background py-20 md:py-28">
          <div className="absolute inset-0 opacity-20 bg-rune-pattern" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl px-4 md:px-8">
            <div className="mb-10 flex flex-col justify-between gap-6 border-b border-primary/20 pb-7 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-accent">Dentro do Codex</span>
                <h2 className="mt-3 font-heading text-3xl font-black uppercase text-white md:text-5xl">A campanha continua na tela</h2>
              </div>
              <div className="flex rounded-lg border border-border bg-surface/60 p-1" role="tablist" aria-label="Demonstrações do produto">
                {PRODUCT_VIEWS.map((view) => (
                  <button
                    key={view.id}
                    type="button"
                    role="tab"
                    aria-selected={selectedView === view.id}
                    onClick={() => setSelectedView(view.id)}
                    className={`rounded-md px-4 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors ${selectedView === view.id ? "bg-primary text-background" : "text-text-secondary hover:text-white"}`}
                  >
                    {view.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-primary">{activeView.eyebrow}</span>
                <h3 className="mt-3 font-heading text-2xl font-black uppercase leading-tight text-white md:text-4xl">{activeView.title}</h3>
                <p className="mt-5 text-sm leading-7 text-text-secondary">{activeView.description}</p>
                <ul className="mt-7 space-y-3">
                  {activeView.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-3 text-xs font-semibold text-[#d6cfb9]">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-accent"><Check className="h-3 w-3" /></span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <GrimoireButton className="mt-8" variant="outline" onClick={() => router.push(activeView.route)}>
                  {activeView.action} <ChevronRight className="h-4 w-4" />
                </GrimoireButton>
              </div>
              <div className="lg:col-span-7">
                <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-black shadow-[0_30px_80px_rgba(0,0,0,.5)]">
                  <div className="flex items-center gap-2 border-b border-white/10 bg-[#0a1716] px-4 py-3">
                    <span className="h-2 w-2 rounded-full bg-[#7b3131]" />
                    <span className="h-2 w-2 rounded-full bg-[#8a6d24]" />
                    <span className="h-2 w-2 rounded-full bg-[#286954]" />
                    <span className="ml-3 text-[8px] font-bold uppercase tracking-[0.2em] text-text-muted">Codex D20 em sessão</span>
                  </div>
                  <OptimizedLoopVideo
                    key={activeView.video}
                    src={activeView.video}
                    poster={activeView.poster}
                    label={`Demonstração: ${activeView.label}`}
                    className="aspect-video w-full"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="herois" className="bg-[#071817] py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-4 md:px-8">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
              <div className="relative min-h-[520px] overflow-hidden border border-primary/25 bg-black lg:col-span-7">
                <Image key={activeHero.image} src={activeHero.image} alt={`Arte da classe ${activeHero.name}`} fill sizes="(max-width: 1024px) 100vw, 58vw" className="object-cover object-top transition-opacity duration-500" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#071817]/80" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071817] via-[#071817]/80 to-transparent p-7 pt-28 md:p-10 md:pt-36">
                  <span className="text-[9px] font-bold uppercase tracking-[0.24em]" style={{ color: activeHero.accent }}>{activeHero.role}</span>
                  <h2 className="mt-2 font-heading text-4xl font-black uppercase text-white md:text-6xl">{activeHero.name}</h2>
                  <p className="mt-3 max-w-xl text-xs leading-6 text-[#cbc4af] md:text-sm">{activeHero.description}</p>
                </div>
              </div>

              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <span className="text-[9px] font-bold uppercase tracking-[0.24em] text-primary">Caminhos heroicos</span>
                  <h2 className="mt-3 font-heading text-3xl font-black uppercase text-white md:text-4xl">Conheça antes de escolher</h2>
                  <p className="mt-4 max-w-lg text-sm leading-7 text-text-secondary">Cada classe apresenta identidade, fantasia de jogo, proficiências, recursos e escolhas de primeiro nível dentro do criador.</p>
                </div>
                <div className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {HEROES.map((hero, index) => (
                    <button
                      key={hero.name}
                      type="button"
                      onClick={() => setSelectedHero(index)}
                      aria-pressed={selectedHero === index}
                      className={`group relative aspect-[4/5] overflow-hidden border text-left transition-all ${selectedHero === index ? "border-primary shadow-[0_0_0_1px_rgba(201,168,76,.35)]" : "border-white/10 hover:border-primary/50"}`}
                    >
                      <Image src={hero.image} alt="" fill sizes="160px" className="object-cover object-top transition-transform duration-500 group-hover:scale-105" />
                      <span className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
                      <span className="absolute inset-x-0 bottom-0 p-3 font-heading text-[10px] font-bold uppercase text-white">{hero.name}</span>
                    </button>
                  ))}
                </div>
                <GrimoireButton className="mt-7 self-start" variant="primary" onClick={() => router.push("/characters/new")}>
                  Explorar todas as classes <ArrowRight className="h-4 w-4" />
                </GrimoireButton>
              </div>
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden border-y border-primary/15 py-20 md:py-28">
          <Image src="/grade_racas.jpg.png" alt="Galeria de povos fantásticos disponíveis no Codex D20" fill sizes="100vw" className="object-cover opacity-20" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#03100f_0%,rgba(3,16,15,.78)_50%,#03100f_100%)]" />
          <div className="relative mx-auto max-w-4xl px-4 text-center md:px-8">
            <Wand2 className="mx-auto h-7 w-7 text-primary" />
            <h2 className="mt-5 font-heading text-3xl font-black uppercase text-white md:text-5xl">Um único tomo para toda a jornada</h2>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#c8c1ad]">Da primeira escolha na criação até a última rolagem da sessão, o Codex mantém personagem, regras e ferramentas no mesmo fluxo.</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <GrimoireButton variant="primary" size="lg" onClick={() => goToAccess("register")}>
                Começar minha jornada <ArrowRight className="h-4 w-4" />
              </GrimoireButton>
              <GrimoireButton variant="secondary" size="lg" onClick={() => goToAccess("login")}>Já tenho uma conta</GrimoireButton>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#020b0a] py-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 md:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-border pb-8 md:flex-row md:items-center">
            <div>
              <p className="font-heading text-base font-black tracking-[0.16em] text-primary">CODEX D20</p>
              <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-text-muted">Companheiro digital de campanha</p>
            </div>
            <div className="flex flex-wrap gap-5 text-[9px] font-bold uppercase tracking-[0.16em] text-text-secondary">
              <a href="#experiencia" className="hover:text-primary">Experiência</a>
              <a href="#herois" className="hover:text-primary">Classes</a>
              <button type="button" onClick={() => router.push("/spellbook")} className="hover:text-primary">Grimório</button>
            </div>
          </div>
          <div className="flex flex-col justify-between gap-4 text-[9px] leading-5 text-text-muted md:flex-row">
            <p className="max-w-2xl">Conteúdo baseado no SRD 5.1. O Codex D20 não é afiliado, patrocinado ou endossado pela Wizards of the Coast.</p>
            <p>{new Date().getFullYear()} Codex D20. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
