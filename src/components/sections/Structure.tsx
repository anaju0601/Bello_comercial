import Container from "../ui/Container";

import {
  Boxes,
  Warehouse,
  Truck,
  MonitorCog,
} from "lucide-react";

const structureItems = [
  {
    icon: MonitorCog,
    title: "Tecnologia Integrada",
    description:
      "ERP e sistemas inteligentes garantindo precisão em toda a operação.",
  },
  {
    icon: Warehouse,
    title: "Controle de Estoque",
    description:
      "Disponibilidade de produtos com controle eficiente e reposição constante.",
  },
  {
    icon: Truck,
    title: "Logística Inteligente",
    description:
      "Processos otimizados para entregas rápidas e seguras.",
  },
  {
    icon: Boxes,
    title: "Gestão Comercial",
    description:
      "Equipe especializada oferecendo atendimento consultivo e personalizado.",
  },
];

export default function Structure() {
  return (
    <section id="estrutura" aria-labelledby="structure-title" className="bg-(--color-primary) py-12 sm:py-16 lg:py-24">
      <Container className="grid items-center gap-10 lg:grid-cols-[0.94fr_1.06fr] lg:gap-16">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-blue-100 after:mt-4 after:block after:h-0.5 after:w-11 after:bg-blue-200">
            NOSSA ESTRUTURA
          </p>
          <h2 id="structure-title" className="mt-5 max-w-[17ch] text-[clamp(2.25rem,4.2vw,3.6rem)] leading-[1.06] font-bold tracking-[-0.045em] text-balance text-white">
            Estrutura que garante eficiência em cada entrega
          </h2>
          <p className="mt-5 max-w-[43ch] text-base leading-relaxed text-blue-50 lg:mt-6 lg:text-lg">
            Investimos continuamente em novos produtos, tecnologia, logística e gestão para
            oferecer um atendimento ágil, seguro e eficiente aos nossos clientes.
          </p>
        </div>

        <ul role="list" className="border-y border-white/30">
          {structureItems.map(({ icon: Icon, title, description }) => (
            <li key={title} className="grid grid-cols-[2rem_minmax(0,1fr)] items-start gap-3 border-b border-white/30 py-4 last:border-b-0 sm:grid-cols-[2.5rem_minmax(0,1fr)] sm:gap-4 sm:py-5">
              <Icon size={26} strokeWidth={1.65} aria-hidden="true" className="mt-0.5 text-blue-100" />
              <div>
                <h3 className="text-lg font-semibold tracking-tight text-white">{title}</h3>
                <p className="mt-1 text-base leading-relaxed text-blue-50">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
