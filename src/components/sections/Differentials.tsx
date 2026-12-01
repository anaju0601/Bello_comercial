import {
  Package,
  Headphones,
  Database,
  Truck,
} from "lucide-react";

import Container from "../ui/Container";

const features = [
  {
    icon: Package,
    title: "Grande Variedade",
    description:
      "Mais de 10.000 produtos nacionais e importados para atender todas as necessidades do seu negócio.",
    theme: {
      icon: "bg-blue-50 text-blue-600",
      accent: "bg-blue-600",
      border: "hover:border-blue-600",
    },
  },
  {
    icon: Headphones,
    title: "Atendimento Especializado",
    description:
      "Equipe dedicada e consultiva para orientar suas compras e garantir o melhor custo-benefício.",
    theme: {
      icon: "bg-red-50 text-red-600",
      accent: "bg-red-600",
      border: "hover:border-red-600",
    },
  },
  {
    icon: Database,
    title: "Estoque Disponível",
    description:
      "Controle rigoroso de inventário garantindo disponibilidade imediata dos produtos.",
    theme: {
      icon: "bg-emerald-50 text-emerald-600",
      accent: "bg-emerald-600",
      border: "hover:border-emerald-600",
    },
  },
  {
    icon: Truck,
    title: "Entrega Rápida",
    description:
      "Logística eficiente com frota própria para entregas ágeis e seguras.",
    theme: {
      icon: "bg-amber-50 text-amber-500",
      accent: "bg-amber-500",
      border: "hover:border-amber-500",
    },
  },
];

export default function Differentials() {
  return (
    <section className="bg-white py-12 sm:py-14">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-[#005CAA]">
            POR QUE ESCOLHER A BELLO
          </span>

          <h2 className="mt-3 text-3xl leading-tight font-bold text-balance text-slate-900 sm:text-[36px]">
            Nossos Diferenciais
          </h2>

          <p className="mt-4 text-base leading-relaxed text-balance text-slate-600 sm:mt-6 sm:text-[20px] sm:leading-8">
            Mais de 20 anos de experiência no mercado atacadista,
            sempre inovando para servir melhor.
          </p>
        </div>

        <div className="mx-auto mt-7 grid max-w-4xl gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-5">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.title}
                className={`
                  group
                  relative
                  grid
                  grid-cols-[2.5rem_minmax(0,1fr)]
                  gap-3
                  overflow-hidden
                  rounded-2xl
                  border
                  border-slate-200
                  bg-white
                  p-4
                  lg:block
                  lg:p-7
                  motion-safe:transition-all
                  motion-safe:duration-300
                  motion-safe:hover:-translate-y-2
                  hover:shadow-lg
                  ${feature.theme.border}
                `}
              >
                <div
                  className={`
                    flex
                    size-10
                    items-center
                    justify-center
                    rounded-xl
                    lg:mb-6
                    lg:size-14
                    motion-safe:transition-transform
                    motion-safe:duration-300
                    motion-safe:group-hover:scale-110
                    ${feature.theme.icon}
                  `}
                >
                  <Icon size={22} strokeWidth={2} aria-hidden="true" />
                </div>

                <div>
                  <h3 className="text-lg leading-tight font-bold text-slate-900 lg:text-[24px]">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-base leading-relaxed text-slate-600 lg:mt-4 lg:text-[15px] lg:leading-7">
                    {feature.description}
                  </p>
                </div>

                <div
                  className={`
                    absolute
                    bottom-0
                    left-0
                    h-[3px]
                    w-full
                    origin-left
                    scale-x-0
                    motion-safe:transition-transform
                    motion-safe:duration-300
                    motion-safe:group-hover:scale-x-100
                    ${feature.theme.accent}
                  `}
                />
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
