import { company, showPartners } from "../../../data/site";
import Container from "../../ui/Container";
import FooterContact from "./FooterContact";
import FooterLinks from "./FooterLinks";
import { siteHref } from "../../../utils/siteNavigation";

const companyLinks = [
  { label: "Sobre a Bello", href: "#sobre" },
  { label: "Nossa estrutura", href: "#estrutura" },
  { label: "Processo comercial", href: "#processo" },
  ...(showPartners ? [{ label: "Marcas e parceiros", href: "#marcas" }] : []),
];

const productLinks = [{ label: "Categorias de produtos", href: "#produtos" }];

export default function Footer() {
  return (
    <footer className="bg-slate-900 py-10 text-slate-300 lg:pt-14">
      <Container>
        <div className="grid gap-8 lg:grid-cols-[1fr_3fr]">
          <a
            href={siteHref("#inicio")}
            className="w-fit self-start rounded-sm text-2xl font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            {company.name}
          </a>

          <nav aria-label="Navegação do rodapé" className="grid gap-6 sm:grid-cols-3">
            <FooterLinks title="Empresa" links={companyLinks} />
            <FooterLinks title="Produtos" links={productLinks} />
            <FooterContact />
          </nav>
        </div>

        <p className="mt-8 border-t border-slate-700 pt-6 text-sm">
          © {new Date().getFullYear()} {company.name}. Todos os direitos reservados.
        </p>
      </Container>
    </footer>
  );
}
