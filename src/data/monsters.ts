export interface PresetMonster {
  id: string;
  name: string;
  type: string;
  cr: string;
  size: "Pequeno" | "Médio" | "Grande" | "Enorme" | "Imenso";
  gridScale: number; // 1 = 1x1, 2 = 2x2, 3 = 3x3
  image_url: string;
}

export const PRESET_MONSTERS: PresetMonster[] = [
  {
    id: "monster-pack-custom",
    name: "Coleção de Monstros Épicos",
    type: "Bestiário Customizado",
    cr: "Vários",
    size: "Médio",
    gridScale: 1,
    image_url: "/monsters/dnd_monster_tokens.jpg"
  },
  {
    id: "monster-goblin",
    name: "Goblin Batedor",
    type: "Humanoide (Goblinóide)",
    cr: "1/4",
    size: "Pequeno",
    gridScale: 1,
    image_url: "/monsters/goblin.jpg"
  },
  {
    id: "monster-orc",
    name: "Orc Guerreiro",
    type: "Humanoide (Orc)",
    cr: "1/2",
    size: "Médio",
    gridScale: 1,
    image_url: "/monsters/orc.jpg"
  },
  {
    id: "monster-skeleton",
    name: "Esqueleto Arqueiro",
    type: "Morto-Vivo",
    cr: "1/4",
    size: "Médio",
    gridScale: 1,
    image_url: "/monsters/skeleton.jpg"
  },
  {
    id: "monster-beholder",
    name: "Beholder (Observador)",
    type: "Aberração",
    cr: "13",
    size: "Grande",
    gridScale: 2,
    image_url: "/monsters/beholder.jpg"
  },
  {
    id: "monster-red-dragon",
    name: "Dragão Vermelho",
    type: "Dragão",
    cr: "17",
    size: "Enorme",
    gridScale: 3,
    image_url: "/monsters/dragao_vermelho.jpg"
  },
  {
    id: "monster-mind-flayer",
    name: "Devorador de Mentes",
    type: "Aberração",
    cr: "7",
    size: "Médio",
    gridScale: 1,
    image_url: "/monsters/mind_flayer.jpg"
  },
  {
    id: "monster-wolf",
    name: "Lobo Atroz",
    type: "Fera",
    cr: "1",
    size: "Grande",
    gridScale: 2,
    image_url: "/monsters/wolf.jpg"
  },
  {
    id: "monster-lich",
    name: "Lich Arcano",
    type: "Morto-Vivo",
    cr: "21",
    size: "Médio",
    gridScale: 1,
    image_url: "/monsters/lich.jpg"
  },
  {
    id: "monster-mimic",
    name: "Mímico",
    type: "Monstruosidade",
    cr: "2",
    size: "Médio",
    gridScale: 1,
    image_url: "/monsters/mimic.jpg"
  },
  {
    id: "monster-ochre-jelly",
    name: "Gelatina Ocre",
    type: "Limo",
    cr: "2",
    size: "Grande",
    gridScale: 2,
    image_url: "/monsters/ochre_jelly.jpg"
  },
  {
    id: "monster-vampire",
    name: "Vampiro",
    type: "Morto-Vivo",
    cr: "13",
    size: "Médio",
    gridScale: 1,
    image_url: "/monsters/vampire.jpg"
  },
  {
    id: "monster-troll",
    name: "Troll",
    type: "Gigante",
    cr: "5",
    size: "Grande",
    gridScale: 2,
    image_url: "/monsters/troll.jpg"
  },
  {
    id: "monster-owlbear",
    name: "Urso-Coruja",
    type: "Monstruosidade",
    cr: "3",
    size: "Grande",
    gridScale: 2,
    image_url: "https://images.unsplash.com/photo-1534823983341-d4e6e4aa046c?w=400&auto=format&fit=crop&q=80"
  },
  {
    id: "monster-wraith",
    name: "Espectro",
    type: "Morto-Vivo",
    cr: "5",
    size: "Médio",
    gridScale: 1,
    image_url: "https://images.unsplash.com/photo-1509248961158-e54f6934749c?w=400&auto=format&fit=crop&q=80"
  },
  {
    id: "monster-hill-giant",
    name: "Gigante das Colinas",
    type: "Gigante",
    cr: "5",
    size: "Enorme",
    gridScale: 3,
    image_url: "https://images.unsplash.com/photo-1535663116935-714f6d5c122b?w=400&auto=format&fit=crop&q=80"
  }
];

export interface StatusMarker {
  id: string;
  label: string;
  code: string;
  color: string;
  bg: string;
}

export const STATUS_MARKERS: StatusMarker[] = [
  { id: "hunters_mark", label: "Marca do Caçador", code: "MC", color: "border-red-500 text-red-400", bg: "bg-red-950/80" },
  { id: "advantage", label: "Vantagem", code: "VT", color: "border-amber-400 text-amber-300", bg: "bg-amber-950/80" },
  { id: "disadvantage", label: "Desvantagem", code: "DV", color: "border-purple-500 text-purple-400", bg: "bg-purple-950/80" },
  { id: "poisoned", label: "Envenenado", code: "VN", color: "border-emerald-500 text-emerald-400", bg: "bg-emerald-950/80" },
  { id: "frightened", label: "Amedrontado", code: "MD", color: "border-indigo-500 text-indigo-400", bg: "bg-indigo-950/80" },
  { id: "prone", label: "Caído", code: "CD", color: "border-[#c9a84c] text-yellow-300", bg: "bg-yellow-950/80" },
  { id: "charmed", label: "Amaldiçoado", code: "AM", color: "border-pink-500 text-pink-400", bg: "bg-pink-950/80" },
  { id: "shielded", label: "Escudo Mágico", code: "ES", color: "border-cyan-400 text-cyan-300", bg: "bg-cyan-950/80" },
  { id: "burning", label: "Em Chamas", code: "CH", color: "border-orange-500 text-orange-400", bg: "bg-orange-950/80" },
  { id: "unconscious", label: "Inconsciente", code: "IN", color: "border-gray-500 text-gray-400", bg: "bg-gray-900/90" }
];
