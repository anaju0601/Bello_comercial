import { Mail, MessageCircle, Phone } from "lucide-react";
import { contactChannels, contactLink } from "../../data/site";
import Container from "../ui/Container";
import QuoteForm from "../forms/QuoteForm";
import "./Contact.css";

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
    additional: contactChannels.filter(
      ({ label }) => label.trim().toLowerCase() === channel.label.toLowerCase(),
    ).slice(1),
  }))
  .filter(({ details }) => details || import.meta.env.DEV);

const channelClassName = "grid min-h-12 grid-cols-[1.25rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1 py-3 sm:flex sm:gap-x-3 sm:py-2.5";

interface ContactProps {
  serviceLocation: string;
  onServiceLocationChange: (location: string) => void;
  locationRequest: number;
}

export default function Contact({ serviceLocation, onServiceLocationChange, locationRequest }: ContactProps) {
  return (
    <section
      id={contactLink.href.slice(1)}
      aria-labelledby="contact-title"
      className="bg-[#F6F9FF] py-12 sm:py-16 lg:py-24"
    >
      <Container className="max-sm:px-4">
        <div className="contact-panel">
          <div className="contact-panel__intro">
            <h2 id="contact-title" className="contact-panel__title">
              Vamos conversar sobre <span>seu negócio</span>
            </h2>
            <p className="mt-4 max-w-[32ch] text-base leading-relaxed text-slate-700 lg:text-lg">
              Conte-nos o que sua empresa precisa para solicitar um orçamento.
            </p>

            {channels.length > 0 && (
              <div className="mt-8 max-w-sm lg:mt-10">
                <h3 className="mb-3 text-base font-semibold text-slate-900 before:mb-4 before:block before:h-0.5 before:w-9 before:bg-(--color-primary)">
                  Prefere falar diretamente?
                </h3>
                <ul role="list" className="divide-y divide-slate-300/70 border-y border-slate-300/70">
                  {channels.map(({ label, icon: Icon, details, additional }) => {
                    if (details && additional.length > 0) {
                      return (
                        <li key={label} className={channelClassName}>
                          <Icon size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-(--color-primary)" />
                          <span className="min-w-0 font-semibold text-slate-900">{label}</span>
                          <div className="col-start-2 min-w-0 text-sm text-slate-600 sm:ml-auto sm:text-right">
                            {[details, ...additional].map(entry => (
                              <a key={entry.href} href={entry.href} className="flex min-h-11 items-center rounded-sm py-1 wrap-anywhere hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) sm:justify-end">
                                {entry.value}
                              </a>
                            ))}
                          </div>
                        </li>
                      );
                    }
                    const content = (
                      <>
                        <Icon size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-(--color-primary)" />
                        <span className="min-w-0 font-semibold text-slate-900">{label}</span>
                        <span className="col-start-2 min-w-0 text-sm wrap-anywhere text-slate-600 sm:ml-auto sm:text-right">
                          {details?.value ?? "Prévia sem dados"}
                        </span>
                      </>
                    );

                    return (
                      <li key={label}>
                        {details ? (
                          <a
                            href={details.href}
                            className={`${channelClassName} rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)`}
                          >
                            {content}
                          </a>
                        ) : (
                          <span className={channelClassName}>{content}</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          <QuoteForm serviceLocation={serviceLocation} onServiceLocationChange={onServiceLocationChange} locationRequest={locationRequest} />
        </div>
      </Container>
    </section>
  );
}
