export type BattleMapDefinition = {
  id: string;
  name: string;
  subtitle: string;
  image: string;
  accent: string;
};

export const BATTLE_MAPS: BattleMapDefinition[] = [
  { id: "forest-ruins", name: "Ruínas de Erídia", subtitle: "Floresta ancestral", image: "/battlemaps/forest-ruins.webp", accent: "#7ca66b" },
  { id: "dwarven-forge", name: "Forja Abissal", subtitle: "Fortaleza subterrânea", image: "/battlemaps/dwarven-forge.webp", accent: "#d17a36" },
  { id: "wayfarer-inn", name: "Estalagem do Andarilho", subtitle: "Salão e aposentos", image: "/battlemaps/wayfarer-inn.webp", accent: "#d2a45d" },
  { id: "desert-temple", name: "Templo Soterrado", subtitle: "Escavação no deserto", image: "/battlemaps/desert-temple.webp", accent: "#d7aa61" },
  { id: "frozen-shrine", name: "Santuário de Gelo", subtitle: "Precipício congelado", image: "/battlemaps/frozen-shrine.webp", accent: "#79bce0" },
];

