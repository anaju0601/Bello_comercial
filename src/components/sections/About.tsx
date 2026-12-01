import Container from "../ui/Container";
import aboutImage from "../../assets/images/products/sede.jpg";

import {
  Target,
  Eye,
  Gem,
  Handshake,
} from "lucide-react";

const values = [
  {
    icon: Target,
    title: "Missão",
    description:
      "Oferecer soluções completas em distribuição, garantindo qualidade, agilidade e confiança para nossos clientes.",
    theme: {
      icon: "bg-blue-50 text-blue-600",
      accent: "bg-blue-600",
      border: "hover:border-blue-600",
    },
  },
  {
    icon: Eye,
    title: "Visão",
    description:
      "Ser referência no mercado atacadista, reconhecida pela excelência em atendimento e inovação.",
    theme: {
      icon: "bg-emerald-50 text-emerald-600",
      accent: "bg-emerald-600",
      border: "hover:border-emerald-600",
    },
  },
  {
    icon: Gem,
    title: "Valores",
    description:
      "Ética, compromisso, transparência, respeito e foco no sucesso dos nossos parceiros.",
    theme: {
      icon: "bg-amber-50 text-amber-500",
      accent: "bg-amber-500",
      border: "hover:border-amber-500",
    },
  },
  {
    icon: Handshake,
    title: "Compromisso",
    description:
      "Construir relacionamentos duradouros através de um atendimento próximo e de soluções eficientes.",
    theme: {
      icon: "bg-red-50 text-red-600",
      accent: "bg-red-600",
      border: "hover:border-red-600",
    },
  },
];

export default function About() {
  return (
    <section id="sobre" className="bg-white py-12 lg:py-10">
      <Container>
        <div className="grid items-center gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10">

          {/* Lado Esquerdo */}

          <div className="relative lg:-mt-15">
            <div className="aspect-[4/3] overflow-hidden rounded-[20px] shadow-md sm:aspect-[16/9] lg:aspect-auto lg:h-[450px] lg:rounded-[28px] lg:shadow-xl">
              <img
                src={aboutImage}
                alt="Centro de distribuição da BELLO Comercial"
                width={678}
                height={452}
                loading="lazy"
                className="
                  h-full
                  w-full
                  object-cover
                  motion-safe:transition-transform
                  motion-safe:duration-700
                  motion-safe:hover:scale-105
                "
              />
            </div>
          </div>

          {/* Lado Direito */}

          <div>

            <span className="text-sm font-bold uppercase tracking-widest text-[#005CAA]">
              SOBRE A BELLO COMERCIAL
            </span>

            <h2 className="mt-2 text-[clamp(2rem,7.4vw,2.5rem)] font-bold leading-[1.08] text-slate-900 max-lg:max-w-[24ch] max-lg:text-balance">
              Mais de duas décadas{" "}
              <br className="hidden lg:block" />
              distribuindo excelência
            </h2>

            <p className="mt-4 max-w-prose text-base leading-relaxed text-slate-600 lg:mt-6 lg:text-[17px] lg:leading-8">
              Fundada com o propósito de revolucionar o mercado atacadista,
              a BELLO Comercial consolidou-se como uma das principais
              distribuidoras da região, oferecendo soluções completas para
              lojistas e revendedores.
            </p>

            <p className="mt-4 max-w-prose text-base leading-relaxed text-slate-600 lg:mt-6 lg:text-[17px] lg:leading-8">
              Nossa infraestrutura moderna, equipe qualificada e compromisso
              com a excelência nos permitem atender com agilidade e eficiência,
              mantendo sempre o foco na satisfação e crescimento dos nossos parceiros.
            </p>

            {/* Cards */}

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:gap-5">

              {values.map((item) => {
                const Icon = item.icon;

                return (
                  <article
                    key={item.title}
                    className={`
                      group
                      relative
                      grid
                      grid-cols-[2.25rem_minmax(0,1fr)]
                      gap-3
                      overflow-hidden
                      rounded-[22px]
                      border
                      border-slate-200
                      bg-[#F6F9FF]
                      p-4
                      lg:block
                      lg:p-5
                      motion-safe:transition-all
                      motion-safe:duration-300
                      motion-safe:hover:-translate-y-2
                      hover:shadow-xl
                      ${item.theme.border}
                    `}
                  >

                    <div
                      className={`
                        flex
                        size-9
                        items-center
                        justify-center
                        rounded-xl
                        lg:mb-4
                        lg:size-10
                        motion-safe:transition-transform
                        motion-safe:duration-300
                        motion-safe:group-hover:scale-110
                        ${item.theme.icon}
                      `}
                    >
                      <Icon size={20} aria-hidden="true" />
                    </div>

                    <div>
                      <h3 className="text-lg leading-tight font-bold text-slate-900 lg:text-[20px]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-base leading-relaxed text-slate-600 lg:mt-2 lg:text-sm lg:leading-6">
                        {item.description}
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
                        ${item.theme.accent}
                      `}
                    />

                  </article>
                );
              })}

            </div>

          </div>

        </div>
      </Container>
    </section>
  );
}
