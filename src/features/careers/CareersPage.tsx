import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import Container from "../../components/ui/Container";
import ApplicationForm from "./ApplicationForm";

export default function CareersPage() {
  useEffect(() => { document.title = "Trabalhe conosco · BELLO Comercial"; }, []);
  return <main id="careers-main" className="bg-slate-50 pb-14 sm:pb-20">
    <section className="bg-[#073458] py-10 text-white sm:py-14" aria-labelledby="careers-title">
      <Container>
        <a href="/" className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm text-blue-100 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"><ArrowLeft size={16} aria-hidden="true" />Voltar ao site</a>
        <p className="mt-4 text-sm font-bold tracking-[.12em] text-blue-100 uppercase">Pessoas que fazem a BELLO</p>
        <h1 id="careers-title" className="mt-3 text-[clamp(2.1rem,6vw,3.5rem)] leading-tight font-extrabold tracking-[-.04em]">Trabalhe conosco</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-blue-50 sm:text-lg">Faça parte da BELLO Comercial. Estamos em busca de profissionais que queiram crescer conosco.</p>
      </Container>
    </section>
    <Container className="pt-8 sm:pt-12">
      <div className="grid min-w-0 items-start gap-8 lg:grid-cols-[.65fr_1.35fr] lg:gap-12">
        <aside className="min-w-0">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Conte sua trajetória.</h2>
          <p className="mt-4 text-base leading-7 text-slate-600">Compartilhe sua experiência, sua área de interesse e as regiões onde pretende atuar.</p>
          <p className="mt-4 text-sm leading-6 text-slate-600">Tenha seu currículo em PDF, com até 5 MB. Informe apenas os dados necessários à candidatura; não inclua documentos de identidade ou informações sensíveis.</p>
          <p className="mt-4 border-t border-slate-200 pt-4 text-sm leading-6 text-slate-600">Este canal é destinado a candidaturas. Para assuntos comerciais, <a href="/#contato" className="font-semibold text-(--color-primary) underline underline-offset-4">fale com nossa equipe</a>.</p>
        </aside>
        <ApplicationForm />
      </div>
    </Container>
  </main>;
}
