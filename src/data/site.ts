export { default as partners } from "./partners.json";

export const contactLink = { label: "Contato", href: "#contato" };

interface ContactChannel {
  label: string;
  value: string;
  href: string;
}

export const contactChannels: ContactChannel[] = [
  { label: "Telefone", value: "3878-2801", href: "tel:+551138782801" },
  { label: "WhatsApp", value: "(11) 91478-5744", href: "https://wa.me/5511914785744" },
  { label: "E-mail", value: "comercial@bellocomercialsp.com.br", href: "mailto:comercial@bellocomercialsp.com.br" },
  { label: "E-mail", value: "contato@bellocomercialsp.com.br", href: "mailto:contato@bellocomercialsp.com.br" },
];

export const quoteFormConfig = {
  endpoint: "",
  privacyPolicyUrl: "",
  privacyAcknowledgementText:
    "Li a Política de Privacidade e estou ciente do tratamento dos meus dados para esta solicitação.",
  marketingConsentText:
    "Quero receber comunicações comerciais da BELLO Comercial.",
};

export const navigation: Array<{ label: string; href: string; available?: boolean }> = [
  {
    label: "Início",
    href: "#inicio",
  },
  {
    label: "Produtos",
    href: "#produtos",
  },
  {
    label: "Catálogo",
    href: "/catalogo",
  },
  {
    label: "Sobre",
    href: "#sobre",
  },
  {
    label: "Regiões",
    href: "#regioes",
  },
  {
    label: "Marcas",
    href: "#marcas",
  },
  contactLink,
];

export const company = {
  name: "BELLO Comercial",
  cta: "Solicitar orçamento",
};
