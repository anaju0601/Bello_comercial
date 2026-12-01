import { Box, Building2 } from "lucide-react";
import { company } from "../../../data/site";
import Container from "../../ui/Container";
import FooterContact from "./FooterContact";
import FooterLinks from "./FooterLinks";
import { siteHref } from "../../../utils/siteNavigation";

const companyLinks = [
  { label: "Sobre a Bello", href: "#sobre" },
  { label: "Nossa estrutura", href: "#estrutura" },
  { label: "Processo comercial", href: "#processo" },
  { label: "Marcas e parceiros", href: "#marcas" },
  { label: "Rever vinheta", href: "/?vinheta=rever" },
];

const productLinks = [{ label: "Categorias de produtos", href: "#produtos" }];

export default function Footer() {
  return (
    <footer id="rodape" className="bg-(--color-primary-dark) pt-8 pb-5 text-white sm:pt-9">
      <Container>
        <div className="grid items-start gap-6 md:grid-cols-[8rem_minmax(0,1fr)] md:gap-9 lg:grid-cols-[10rem_minmax(0,1fr)] lg:gap-12">
          <a
            href={siteHref("#inicio")}
            className="w-fit rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <img
              src="/images/bello-logo.png"
              alt={company.name}
              width={1064}
              height={992}
              loading="lazy"
              className="h-auto w-24 brightness-0 invert sm:w-28"
            />
          </a>

          <nav
            aria-label="Navegação do rodapé"
            className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 sm:gap-x-6 max-sm:[&>div:first-child]:row-span-2"
          >
            <FooterLinks title="Empresa" icon={Building2} links={companyLinks} />
            <FooterLinks title="Produtos" icon={Box} links={productLinks} />
            <FooterContact />
          </nav>
        </div>

        <div className="mt-5 space-y-1 border-t border-white/25 pt-4 text-sm leading-5 text-white/85">
          <p>© {new Date().getFullYear()} {company.name}. Todos os direitos reservados.</p>
          <p>Desenvolvido por <span className="font-medium text-white">Ana Júlia Morais Moreira</span></p>
        </div>
      </Container>
    </footer>
  );
}
