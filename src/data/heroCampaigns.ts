export interface HeroCampaign {
  id: string; name: string; image: string; width: number; height: number;
  position: string; mobilePosition: string; logo?: string;
}

// Three different compositions per brand. Sources, portfolio checks and rights:
// docs/hero-sobre-refinamento.md. Brand advertising is not SKU availability.
export const heroCampaigns: HeroCampaign[] = [
  { id: "kitkat-chocolate", name: "KitKat", image: "kitkat/chocolate.jpg", width: 1920, height: 652, position: "100% 50%", mobilePosition: "100% 50%", logo: "kitkat" },
  { id: "pilsner-servico", name: "Pilsner Urquell", image: "pilsner/servico.jpg", width: 1600, height: 1067, position: "65% 52%", mobilePosition: "60% 55%", logo: "pilsner" },
  { id: "milka-biscoff", name: "Milka", image: "milka/biscoff.webp", width: 1920, height: 959, position: "76% 60%", mobilePosition: "65% 55%" },
  { id: "kitkat-break", name: "KitKat", image: "kitkat/break.jpg", width: 800, height: 455, position: "70% 50%", mobilePosition: "70% 50%" },
  { id: "pilsner-balcao", name: "Pilsner Urquell", image: "pilsner/balcao.jpg", width: 1600, height: 1067, position: "65% 50%", mobilePosition: "52% 55%", logo: "pilsner" },
  { id: "milka-brasil", name: "Milka", image: "milka/campanha-brasil.jpg", width: 666, height: 832, position: "50% 18%", mobilePosition: "50% 22%" },
  { id: "kitkat-epic", name: "KitKat", image: "kitkat/epic-break.jpg", width: 1920, height: 1080, position: "72% 50%", mobilePosition: "62% 50%", logo: "kitkat" },
  { id: "pilsner-degustacao", name: "Pilsner Urquell", image: "pilsner/degustacao.jpg", width: 1003, height: 1068, position: "50% 58%", mobilePosition: "50% 58%", logo: "pilsner" },
  { id: "milka-keyvisual", name: "Milka", image: "milka/biscoff-keyvisual.webp", width: 704, height: 798, position: "50% 100%", mobilePosition: "50% 100%" },
];
