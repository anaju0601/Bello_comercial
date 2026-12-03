export interface OperationPhoto { id: string; src: string; alt: string; width: number; height: number; position: string }

// Photographs supplied by BELLO; originals retained at the supplied paths.
export const operationPhotos: OperationPhoto[] = [
  { id: "main", src: "/images/company/estoque-geral.jpg", alt: "Estoque geral da BELLO com bebidas e produtos organizados sobre paletes", width: 1448, height: 1086, position: "55% 60%" },
  { id: "chocolates", src: "/images/company/estoque-chocolates.jpg", alt: "Estoque de chocolates e doces da BELLO organizado sobre paletes", width: 1536, height: 1024, position: "40% 70%" },
  { id: "loading", src: "/images/company/carregamento.jpg", alt: "Equipe carregando caixas de produtos no caminhão refrigerado", width: 1536, height: 1024, position: "48% 55%" },
  { id: "pilsner", src: "/images/company/estoque-pilsner.jpg", alt: "Latas e barris de Pilsner Urquell no estoque da BELLO", width: 1536, height: 1024, position: "65% 55%" },
  { id: "facade", src: "/images/company/fachada.jpg", alt: "Fachada do galpão da BELLO Comercial", width: 1261, height: 926, position: "64% 50%" },
];
