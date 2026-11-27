export const SITE_ART = {
  dashboardCitadel: {
    src: "/art/generated/dashboard-citadel.webp",
    alt: "Grupo de aventureiros se aproximando de uma cidadela em ruínas",
    recommendedUse: "Banner amplo do dashboard ou entrada de campanha",
    focalPoint: "right center",
  },
  characterCreationHall: {
    src: "/art/generated/character-creation-hall.webp",
    alt: "Aventureiros reunidos ao redor de uma mesa rúnica",
    recommendedUse: "Criação de personagem, seleção de classe ou tela de identidade",
    focalPoint: "center",
  },
  arcaneGrimoire: {
    src: "/art/generated/arcane-grimoire.webp",
    alt: "Grimório antigo aberto em uma biblioteca arcana",
    recommendedUse: "Grimório, busca de magias ou card de destaque mágico",
    focalPoint: "right center",
  },
  campaignTable: {
    src: "/art/generated/campaign-table.webp",
    alt: "Grupo de aventureiros planejando uma missão sobre um mapa",
    recommendedUse: "Campanhas, sessões recentes ou convite para uma mesa",
    focalPoint: "right center",
  },
  levelUpElf: {
    src: "/art/generated/level-up-elf.webp",
    alt: "Arqueiro élfico observando um vale ao amanhecer",
    recommendedUse: "Level up, ficha de personagem ou conclusão da criação",
    focalPoint: "left center",
  },
} as const;

export type SiteArtKey = keyof typeof SITE_ART;
