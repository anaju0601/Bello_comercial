import Container from "../ui/Container";
import Button from "../ui/Button";
import FloatingCard from "../ui/FloatingCard";
import Stats from "../ui/Stats";
import heroImage from "../../assets/images/hero.jpg";
import { company, contactChannels, contactLink } from "../../data/site";

const whatsApp = contactChannels.find(({ label }) => label.trim().toLowerCase() === "whatsapp");

export default function Hero() {
  return (
    <section id="inicio" className="relative overflow-hidden bg-[#F6F9FF] pt-7 pb-10 lg:pt-4 lg:pb-8">
      <Container className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[repeat(2,minmax(0,1fr))] lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-0">
        <div className="min-w-0 max-w-[560px] lg:col-start-1 lg:row-start-1">
          <span className="inline-flex min-h-9 items-center rounded-full border border-blue-200 bg-blue-100 px-3.5 py-1 text-sm font-semibold text-blue-700 lg:min-h-10 lg:px-5">
            Distribuidor Atacadista Premium
          </span>

          <h1 className="mt-4 text-[clamp(2.125rem,8.7vw,3.25rem)] font-extrabold leading-[1.08] tracking-[-0.045em] text-slate-900 max-lg:text-balance lg:mt-5 lg:text-[54px] lg:tracking-[-2px]">
            Distribuindo qualidade{" "}
            <br className="hidden lg:block" />
            para o <span className="text-[#005CAA]">crescimento</span> do seu negócio.
          </h1>

          <p className="mt-4 max-w-[540px] text-base leading-relaxed text-slate-600 lg:mt-5 lg:text-[17px] lg:leading-8">
            Soluções completas em doces, chocolates, bebidas, vinhos, importados
            e utilidades para lojistas e revendedores.
          </p>

          <div className="mt-6 flex flex-wrap gap-3 lg:mt-7 lg:gap-4">
            <Button href={contactLink.href} className="min-h-12 max-w-full text-center max-sm:w-full">
              {company.cta}
            </Button>
            {whatsApp?.href && (
              <Button href={whatsApp.href} variant="secondary" className="min-h-12 max-w-full text-center max-sm:w-full">
                Falar no WhatsApp
              </Button>
            )}
          </div>
        </div>

        <div className="relative flex min-w-0 justify-end lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pt-12">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-slate-300 shadow-md sm:aspect-[16/9] lg:aspect-auto lg:h-[420px] lg:max-w-[620px] lg:rounded-[28px] lg:shadow-lg">
            <img
              src={heroImage}
              alt="Centro de distribuição"
              width={2560}
              height={1434}
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
          </div>
          <FloatingCard />
        </div>

        <div className="min-w-0 max-w-[560px] lg:col-start-1 lg:row-start-2 lg:mt-10">
          <Stats />
        </div>
      </Container>
    </section>
  );
}
