import { Mail, MessageCircle, Phone } from "lucide-react";
import { contactChannels, contactLink } from "../../data/site";
import Container from "../ui/Container";
import QuoteForm from "../forms/QuoteForm";

const channels = [
  { label: "Telefone", icon: Phone },
  { label: "WhatsApp", icon: MessageCircle },
  { label: "E-mail", icon: Mail },
]
  .map((channel) => ({
    ...channel,
    details: contactChannels.find(
      ({ label }) => label.trim().toLowerCase() === channel.label.toLowerCase(),
    ),
  }))
  .filter(({ details }) => details || import.meta.env.DEV);

const cardClassName =
  "flex h-full items-start gap-3 rounded-2xl border bg-white p-4";

export default function Contact() {
  return (
    <section
      id={contactLink.href.slice(1)}
      aria-labelledby="contact-title"
      className="bg-[#F6F9FF] py-14 lg:py-20"
    >
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <h2 id="contact-title" className="text-3xl font-bold leading-tight text-slate-900 sm:text-4xl">
            Vamos conversar sobre seu negócio
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Conte-nos o que sua empresa precisa para solicitar um orçamento.
          </p>
        </div>

        <QuoteForm />

        {channels.length > 0 && (
          <div className="mx-auto mt-12 max-w-4xl">
            <h3 className="text-center text-xl font-semibold text-slate-900">
              Prefere falar diretamente?
            </h3>
            <ul role="list" className="mt-5 grid gap-4 md:grid-cols-3">
              {channels.map(({ label, icon: Icon, details }) => {
                const content = (
                  <>
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-(--color-primary)">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-slate-900">{label}</span>
                      <span className="mt-1 block text-sm wrap-anywhere text-slate-600">
                        {details?.value ?? "Prévia sem dados"}
                      </span>
                    </span>
                  </>
                );

                return (
                  <li key={label} className="min-w-0">
                    {details ? (
                      <a
                        href={details.href}
                        className={`${cardClassName} border-slate-200 hover:border-(--color-primary) hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-primary)`}
                      >
                        {content}
                      </a>
                    ) : (
                      <div className={`${cardClassName} border-dashed border-slate-300`}>
                        {content}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </Container>
    </section>
  );
}
