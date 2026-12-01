import { useState } from "react";
import Container from "../ui/Container";

import {
  UserPlus,
  MessagesSquare,
  PackageCheck,
  ClipboardCheck,
  Truck,
} from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    theme: {
      active: "bg-blue-600 text-white",
      inactive: "bg-blue-100 text-blue-600",
    },
    title: "Cadastro",
    description: "Cadastre sua empresa para iniciarmos o atendimento.",
  },
  {
    icon: MessagesSquare,
    theme: {
      active: "bg-yellow-600 text-white",
      inactive: "bg-yellow-100 text-blue-600",
    },
    title: "Consultoria",
    description: "Nossa equipe entende sua necessidade.",
  },
  {
    icon: PackageCheck,
    theme: {
      active: "bg-red-600 text-white",
      inactive: "bg-red-100 text-blue-600",
    },
    title: "Pedido",
    description: "Confirmamos seu pedido rapidamente.",
  },
  {
    icon: ClipboardCheck,
    theme: {
      active: "bg-green-600 text-white",
      inactive: "bg-green-100 text-blue-600",
    },
    title: "Separação",
    description: "Conferimos todos os produtos.",
  },
  {
    icon: Truck,
    theme: {
      active: "bg-blue-600 text-white",
      inactive: "bg-blue-100 text-blue-600",
    },
    title: "Entrega",
    description: "Receba seus produtos com rapidez.",
  },
];

export default function Process() {
  const [activeStep, setActiveStep] = useState(-1);
  const progress = Math.max(0, activeStep) / (steps.length - 1) * 80;

  return (
    <section id="processo" aria-labelledby="process-title" className="bg-white py-12 lg:py-10">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-[#005CAA]">
            COMO FUNCIONA
          </span>
          <h2 id="process-title" className="mt-3 text-[clamp(2rem,6vw,2.5rem)] leading-tight font-bold text-balance text-slate-900">
            Processo Comercial
          </h2>
          <p className="mt-4 text-base leading-relaxed text-balance text-slate-600 md:mt-5 md:leading-8">
            Conheça as etapas para iniciar sua parceria com a Bello Comercial.
          </p>
        </div>

        <div className="relative mx-auto mt-8 max-w-6xl md:mt-12">
          <div aria-hidden="true" className="absolute inset-x-[10%] top-7 hidden h-0.5 bg-slate-200 md:block" />
          <div
            aria-hidden="true"
            className="absolute top-7 left-[10%] hidden h-[3px] overflow-hidden rounded-full bg-[#005CAA] motion-safe:transition-[width] motion-safe:duration-500 md:block"
            style={{ width: `${progress}%` }}
          >
            {activeStep >= 0 && (
              <div className="animate-process-shine absolute inset-0 motion-reduce:hidden" />
            )}
          </div>

          <ol role="list" className="relative mx-auto grid max-w-lg gap-5 md:max-w-none md:grid-cols-5 md:gap-0">
            {steps.map(({ icon: Icon, title, description, theme }, index) => (
              <li
                key={title}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setActiveStep(index);
                }}
                onPointerLeave={() => setActiveStep(-1)}
                className="relative grid min-w-0 grid-cols-[2.5rem_minmax(0,1fr)] items-start gap-3.5 before:absolute before:top-5 before:-bottom-10 before:left-5 before:w-px before:bg-slate-200 last:before:hidden md:flex md:flex-col md:items-center md:gap-0 md:px-2 md:text-center md:before:hidden"
              >
                <div
                  className={`relative z-10 grid size-10 place-items-center rounded-full motion-safe:transition-[color,background-color,scale] motion-safe:duration-300 md:size-14 ${
                    activeStep >= index ? `${theme.active} motion-safe:md:scale-105` : theme.inactive
                  }`}
                >
                  <Icon aria-hidden="true" className="size-5 md:size-6" />
                </div>
                <div className="min-w-0 pt-1 md:pt-4">
                  <h3 className="text-base leading-tight font-bold break-words text-slate-900 lg:text-lg">
                    {title}
                  </h3>
                  <p className="mt-1 max-w-[33ch] text-base leading-relaxed text-slate-600 md:mt-2 md:max-w-[170px] md:text-sm md:leading-6">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
