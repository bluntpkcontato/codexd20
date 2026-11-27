import { Mountain, Wind, Heart, Brain, Eye, Flame } from "lucide-react";

export const ATTR_INFO: Record<string, { name: string; icon: any; color: string; description: string; examples: string }> = {
  FOR: { name: "Força",        icon: Mountain, color: "text-red-400",    description: "Poder físico bruto. Carregue cargas pesadas, arrebente portas e acerte inimigos em combate corpo a corpo.", examples: "Atacar com espada, erguer pedra enorme, agarrar inimigo" },
  DES: { name: "Destreza",     icon: Wind,     color: "text-green-400",  description: "Agilidade, reflexos e coordenação. Determina sua iniciativa e defesa quando se esquiva.", examples: "Atirar com arco, se esgueirar, fazer malabarismo" },
  CON: { name: "Constituição", icon: Heart,    color: "text-rose-400",   description: "Resistência e vitalidade. Determina seu HP máximo e resistência a doenças e venenos.", examples: "Resistir veneno, marcha prolongada, prender o fôlego" },
  INT: { name: "Inteligência", icon: Brain,    color: "text-blue-400",   description: "Raciocínio lógico, memória e aprendizado. Magos usam INT para conjurar seus feitiços.", examples: "Lembrar de história, decifrar código, usar magia arcana" },
  SAB: { name: "Sabedoria",    icon: Eye,      color: "text-amber-400",  description: "Percepção, intuição e conexão com o mundo. Clérigos canalizam poder divino via SAB.", examples: "Notar emboscada, curar ferimentos, sentir mentiras" },
  CAR: { name: "Carisma",      icon: Flame,    color: "text-purple-400", description: "Força de personalidade, charme e liderança. Bardos e Bruxos usam CAR para sua magia.", examples: "Convencer guarda, intimidar bandido, negociar preço" },
};

export const SKILLS = [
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
  { name: "Adestrar Animais",  attr: "SAB", icon: "" },
  { name: "Medicina",           attr: "SAB", icon: "" },
  { name: "Natureza",           attr: "INT", icon: "" },
  { name: "Percepção",          attr: "SAB", icon: "" },
  { name: "Persuasão",          attr: "CAR", icon: "" },
  { name: "Prestidigitação",    attr: "DES", icon: "" },
  { name: "Religião",           attr: "INT", icon: "" },
  { name: "Sobrevivência",      attr: "SAB", icon: "" },
];

export const CONDITIONS = [
  { name: "Envenenado",  icon: "", color: "green",  desc: "Desvantagem em ataques e testes de habilidade." },
  { name: "Caído",       icon: "", color: "gray",   desc: "Ataques corpo-a-corpo têm vantagem contra você." },
  { name: "Amedrontado", icon: "", color: "purple", desc: "Não pode avançar em direção à fonte do medo." },
  { name: "Atordoado",   icon: "", color: "yellow", desc: "Incapacitado. TR de CON e DES falham automaticamente." },
  { name: "Enfeitiçado", icon: "", color: "violet", desc: "Não pode atacar o encantador. Ele tem vantagem em CAR." },
  { name: "Invisível",   icon: "", color: "blue",   desc: "Ataques contra você têm desvantagem. Seus ataques têm vantagem." },
];

export const CLASS_THEMES: Record<string, { gradient: string; accent: string; symbol: string }> = {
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
};
