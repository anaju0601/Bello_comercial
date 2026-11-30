interface Partner {
  name: string;
  logo: string;
}

export const partners: Partner[] = [];
export const showPartners = import.meta.env.DEV || partners.length > 0;

export const contactLink = { label: "Contato", href: "#contato" };

interface ContactChannel {
  label: string;
  value: string;
  href: string;
}

export const contactChannels: ContactChannel[] = [];

export const quoteFormConfig = {
  endpoint: "",
  privacyPolicyUrl: "",
  privacyAcknowledgementText:
    "Li a Política de Privacidade e estou ciente do tratamento dos meus dados para esta solicitação.",
  marketingConsentText:
    "Quero receber comunicações comerciais da Bello Comercial.",
};

export const navigation: Array<{ label: string; href: string; available?: boolean }> = [
  {
    label: "Início",
    href: "#inicio",
  },
  {
    label: "Sobre",
    href: "#sobre",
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
    label: "Marcas",
    href: "#marcas",
    available: showPartners,
  },
  contactLink,
];

export const company = {
  name: "Bello Comercial",
  cta: "Solicitar orçamento",
};
