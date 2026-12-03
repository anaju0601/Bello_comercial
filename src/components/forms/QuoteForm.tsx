import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { LoaderCircle, Send } from "lucide-react";
import { quoteFormConfig } from "../../data/site";
import { submitQuoteRequest } from "../../services/quoteRequests";
import Button from "../ui/Button";
import { inquiryMessage } from "../../utils/coverageInquiry";
import { useFormAvailability } from "../../hooks/useFormAvailability";

const fields = [
  { name: "fullName", label: "Nome completo", type: "text", autoComplete: "name", maxLength: 120 },
  { name: "company", label: "Empresa", type: "text", autoComplete: "organization", maxLength: 160 },
  { name: "phone", label: "Telefone/WhatsApp", type: "tel", autoComplete: "tel", maxLength: 30 },
  { name: "email", label: "E-mail", type: "email", autoComplete: "email", maxLength: 254 },
] as const;

type FieldName = typeof fields[number]["name"];
type Errors = Partial<Record<FieldName | "privacyAcknowledged", string>>;
type SubmissionStatus = "idle" | "sending" | "success" | "error" | "unavailable";

const inputClassName =
  "mt-2 block w-full rounded-[0.625rem] border bg-slate-50/50 px-3.5 py-3 text-base text-slate-900 outline-none transition-colors focus-visible:border-(--color-primary) focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-blue-100 disabled:bg-slate-100 motion-reduce:transition-none";
const checkboxClassName =
  "mt-1 size-4 shrink-0 accent-(--color-primary) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-primary)";

function validateField(name: FieldName, rawValue: string) {
  const value = rawValue.trim();

  switch (name) {
    case "fullName":
      return value.length >= 2 && /\p{L}/u.test(value)
        ? undefined
        : "Informe seu nome completo.";
    case "company":
      return value ? undefined : "Informe o nome da empresa.";
    case "phone": {
      const digits = value.replace(/\D/g, "");
      return /^\+?[\d\s().-]+$/.test(value) &&
        digits.length >= 10 && digits.length <= 15 && !/^(\d)\1+$/.test(digits)
        ? undefined
        : "Informe um telefone válido, com DDD ou código do país.";
    }
    case "email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ? undefined
        : "Informe um e-mail válido.";
  }
}

interface QuoteFormProps {
  serviceLocation: string;
  onServiceLocationChange: (location: string) => void;
  locationRequest: number;
}

export default function QuoteForm({ serviceLocation, onServiceLocationChange, locationRequest }: QuoteFormProps) {
  const id = useId();
  const [values, setValues] = useState({
    fullName: "", company: "", phone: "", email: "", message: "",
  });
  const [privacyAcknowledged, setPrivacyAcknowledged] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<SubmissionStatus>("idle");
  const [failureMessage, setFailureMessage] = useState("");
  const sendingRef = useRef(false);
  const statusRef = useRef<HTMLDivElement>(null);
  const locationRef = useRef<HTMLInputElement>(null);
  const websiteRef = useRef<HTMLInputElement>(null);
  const availability = useFormAvailability("quote");
  const privacyPolicyUrl = availability.privacyPolicyUrl;

  useEffect(() => {
    if (locationRequest === 0) return;
    // Run once after the contact anchor, so the selected location and the
    // beginning of the form are visible even below the mobile contact intro.
    const frame = window.requestAnimationFrame(() => {
      if (!sendingRef.current) setStatus("idle");
      locationRef.current?.focus({ preventScroll: true });
      locationRef.current?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [locationRequest]);

  const hasPrivacyPolicy = Boolean(
    privacyPolicyUrl.trim() &&
    quoteFormConfig.privacyAcknowledgementText.trim(),
  );
  const canSend = Boolean(availability.available && quoteFormConfig.endpoint.trim() && hasPrivacyPolicy);
  const isSending = status === "sending";

  function updateField(name: FieldName, value: string) {
    setValues((previous) => ({ ...previous, [name]: value }));
    setStatus("idle");
    if (errors[name]) {
      setErrors((previous) => ({ ...previous, [name]: validateField(name, value) }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendingRef.current || status === "success") return;

    const form = event.currentTarget;
    const nextErrors: Errors = {};
    fields.forEach(({ name }) => {
      const error = validateField(name, values[name]);
      if (error) nextErrors[name] = error;
    });
    if (hasPrivacyPolicy && !privacyAcknowledged) {
      nextErrors.privacyAcknowledged = "Confirme a ciência sobre a Política de Privacidade.";
    }
    setErrors(nextErrors);
    setStatus("idle");

    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      const control = form.elements.namedItem(firstInvalid);
      if (control instanceof HTMLElement) control.focus();
      return;
    }
    if (!canSend) {
      setStatus("unavailable");
      statusRef.current?.focus();
      return;
    }

    sendingRef.current = true;
    setStatus("sending");
    try {
      await submitQuoteRequest({
        fullName: values.fullName.trim(),
        company: values.company.trim(),
        phone: values.phone.trim(),
        email: values.email.trim(),
        serviceLocation: serviceLocation.trim(),
        message: inquiryMessage(values.message, serviceLocation),
        privacyAcknowledged,
        marketingOptIn,
        privacyPolicyUrl,
        formToken: availability.token,
        website: websiteRef.current?.value || "",
      });
      setStatus("success");
    } catch (error) {
      setFailureMessage(error instanceof Error ? error.message : "Não foi possível confirmar o envio.");
      setStatus("error");
    } finally {
      sendingRef.current = false;
      statusRef.current?.focus();
    }
  }

  return (
    <form
      aria-label="Solicitação de orçamento"
      aria-busy={isSending}
      aria-describedby={!canSend ? `${id}-availability` : undefined}
      noValidate
      onSubmit={handleSubmit}
      className="min-w-0 bg-white p-5 sm:p-9 xl:p-12"
    >
      <p className="mb-6 text-sm leading-6 text-slate-600">Os campos marcados com * são obrigatórios.</p>
      <div aria-hidden="true" className="absolute -left-[10000px] h-0 overflow-hidden">
        <label>Deixe este campo vazio<input ref={websiteRef} name="website" type="text" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <fieldset disabled={isSending} className="grid min-w-0 gap-x-5 gap-y-5 md:grid-cols-2">
        <legend className="sr-only">Dados para a solicitação de orçamento</legend>
        <div className="md:col-span-2">
          <label htmlFor={`${id}-serviceLocation`} className="text-sm font-semibold text-slate-900">
            Cidade/localidade de atendimento <span className="font-normal text-slate-500">(opcional)</span>
          </label>
          <input
            ref={locationRef}
            id={`${id}-serviceLocation`}
            name="serviceLocation"
            type="text"
            autoComplete="address-level2"
            maxLength={180}
            value={serviceLocation}
            onChange={event => { onServiceLocationChange(event.target.value); setStatus("idle"); }}
            aria-describedby={`${id}-serviceLocation-hint`}
            placeholder="Sua cidade e estado"
            className={`${inputClassName} border-slate-300`}
          />
          <p id={`${id}-serviceLocation-hint`} className="mt-2 text-sm leading-6 text-slate-500">A seleção no mapa preenche este campo. Você pode editar a localidade.</p>
        </div>

        {fields.map(({ name, label, type, autoComplete, maxLength }) => (
          <div key={name} className="min-w-0">
            <label htmlFor={`${id}-${name}`} className="text-sm font-semibold text-slate-900">
              {label} <span aria-hidden="true">*</span>
            </label>
            <input
              id={`${id}-${name}`}
              name={name}
              type={type}
              autoComplete={autoComplete}
              maxLength={maxLength}
              required
              value={values[name]}
              onChange={(event) => updateField(name, event.target.value)}
              aria-invalid={Boolean(errors[name])}
              aria-describedby={errors[name] ? `${id}-${name}-error` : undefined}
              className={`${inputClassName} ${errors[name] ? "border-red-600" : "border-slate-300"}`}
            />
            {errors[name] && (
              <p id={`${id}-${name}-error`} className="mt-2 text-sm text-red-700">
                {errors[name]}
              </p>
            )}
          </div>
        ))}

        <div className="md:col-span-2">
          <label htmlFor={`${id}-message`} className="text-sm font-semibold text-slate-900">
            Mensagem <span className="font-normal text-slate-500">(opcional)</span>
          </label>
          <textarea
            id={`${id}-message`}
            name="message"
            rows={4}
            maxLength={3000}
            value={values.message}
            onChange={(event) => {
              setValues((previous) => ({ ...previous, message: event.target.value }));
              setStatus("idle");
            }}
            className={`${inputClassName} resize-y border-slate-300`}
          />
        </div>

        <div className="space-y-3 border-t border-slate-200 pt-4 text-sm leading-6 text-slate-600 md:col-span-2">
          <div>
            <div className="flex items-start gap-3">
              <input
                id={`${id}-privacy`}
                name="privacyAcknowledged"
                type="checkbox"
                checked={privacyAcknowledged}
                required={hasPrivacyPolicy}
                disabled={!hasPrivacyPolicy}
                onChange={(event) => {
                  setPrivacyAcknowledged(event.target.checked);
                  setErrors((previous) => ({ ...previous, privacyAcknowledged: undefined }));
                  setStatus("idle");
                }}
                aria-invalid={Boolean(errors.privacyAcknowledged)}
                aria-describedby={errors.privacyAcknowledged
                  ? `${id}-privacy-error`
                  : !hasPrivacyPolicy ? `${id}-privacy-pending` : undefined}
                className={checkboxClassName}
              />
              <div>
                <label htmlFor={`${id}-privacy`}>{quoteFormConfig.privacyAcknowledgementText}</label>
                {privacyPolicyUrl.trim() && (
                  <a
                    href={privacyPolicyUrl}
                    className="ml-1 inline-flex min-h-6 items-center rounded-sm font-semibold text-(--color-primary) underline focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    Ler a Política de Privacidade
                  </a>
                )}
              </div>
            </div>
            {!hasPrivacyPolicy && (
              <p id={`${id}-privacy-pending`} className="mt-1 pl-7 text-sm text-slate-600">
                A Política de Privacidade estará disponível aqui antes da ativação do envio.
              </p>
            )}
            {errors.privacyAcknowledged && (
              <p id={`${id}-privacy-error`} className="mt-2 text-sm text-red-700">
                {errors.privacyAcknowledged}
              </p>
            )}
          </div>
          {quoteFormConfig.marketingConsentText.trim() && (
            <label className="flex items-start gap-3" htmlFor={`${id}-marketing`}>
              <input
                id={`${id}-marketing`}
                name="marketingOptIn"
                type="checkbox"
                checked={marketingOptIn}
                onChange={(event) => {
                  setMarketingOptIn(event.target.checked);
                  setStatus("idle");
                }}
                className={checkboxClassName}
              />
              <span>{quoteFormConfig.marketingConsentText} <span className="text-slate-500">(opcional)</span></span>
            </label>
          )}
        </div>

        {!canSend && (
          <p id={`${id}-availability`} className="rounded-[0.625rem] border border-blue-100 bg-blue-50/70 px-4 py-3 text-sm leading-6 text-slate-700 md:col-span-2">
            O envio de solicitações ainda não está disponível. Você pode preencher e validar os campos.
          </p>
        )}
        <Button
          type="submit"
          disabled={isSending || status === "success"}
          className="min-h-12 w-full gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-primary) disabled:cursor-not-allowed disabled:opacity-60 sm:w-fit sm:min-w-52 md:col-span-2"
        >
          {isSending ? <LoaderCircle size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Send size={18} aria-hidden="true" />}
          {isSending ? "Enviando solicitação…" : "Enviar solicitação"}
        </Button>
      </fieldset>

      <div
        ref={statusRef}
        tabIndex={-1}
        role={status === "error" || status === "unavailable" ? "alert" : "status"}
        className="mt-4 rounded-sm text-sm leading-6 text-slate-700 empty:mt-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-primary)"
      >
        {status === "success" && "Solicitação recebida. A equipe comercial poderá entrar em contato pelos dados informados."}
        {status === "error" && failureMessage}
        {status === "unavailable" && "Os campos foram validados, mas o envio ainda não está disponível. A solicitação não foi enviada."}
      </div>
    </form>
  );
}
