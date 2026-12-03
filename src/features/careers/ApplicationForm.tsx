import { useId, useRef, useState, type FormEvent } from "react";
import { LoaderCircle, Paperclip, Send } from "lucide-react";
import Button from "../../components/ui/Button";
import { useFormAvailability } from "../../hooks/useFormAvailability";
import { submitFormRequest } from "../../services/formRequests";

const states = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");
const groups = [
  { title: "Dados pessoais", fields: [
    { name: "fullName", label: "Nome completo", type: "text", autoComplete: "name", max: 120 },
    { name: "email", label: "E-mail", type: "email", autoComplete: "email", max: 254 },
    { name: "phone", label: "Telefone com DDD", type: "tel", autoComplete: "tel", max: 30 },
    { name: "city", label: "Cidade", type: "text", autoComplete: "address-level2", max: 120 },
    { name: "state", label: "Estado", type: "state", autoComplete: "address-level1", max: 2 },
  ] },
  { title: "Perfil profissional", fields: [
    { name: "experience", label: "Experiência profissional", type: "textarea", max: 4000, hint: "Se esta é sua primeira oportunidade, conte-nos sobre seus interesses e conhecimentos." },
    { name: "area", label: "Área de atuação", type: "text", max: 120 },
    { name: "availability", label: "Disponibilidade", type: "text", max: 500, hint: "Informe seus períodos e horários disponíveis." },
  ] },
  { title: "Região de atuação", fields: [
    { name: "interestState", label: "Estado de interesse", type: "state", max: 2 },
    { name: "interestCity", label: "Cidade de interesse", type: "text", max: 120 },
    { name: "regions", label: "Regiões onde pretende atuar", type: "textarea", max: 1000 },
  ] },
] as const;
const inputStyle = "mt-2 block w-full min-w-0 rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-3 text-base text-slate-900 outline-none focus-visible:border-(--color-primary) focus-visible:ring-2 focus-visible:ring-blue-100 aria-invalid:border-red-600 disabled:bg-slate-100";
const MAX_CV_BYTES = 5 * 1024 * 1024;
type Values = Record<string, string>;

function fieldError(name: string, value: string) {
  if (!value.trim()) return "Preencha este campo.";
  if (name === "fullName" && (value.trim().length < 2 || !/\p{L}/u.test(value))) return "Informe seu nome completo.";
  if (name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return "Informe um e-mail válido.";
  if (name === "phone" && (!/^\+?[\d\s().-]+$/.test(value) || !/^\d{10,15}$/.test(value.replace(/\D/g, "")) || /^(\d)\1+$/.test(value.replace(/\D/g, "")))) return "Informe um telefone válido com DDD.";
  return "";
}
function resumeError(file?: File) {
  if (!file) return "Anexe seu currículo em PDF.";
  if (!/\.pdf$/i.test(file.name) || (file.type && file.type !== "application/pdf")) return "Selecione um arquivo PDF.";
  if (!file.size || file.size > MAX_CV_BYTES) return "O arquivo deve ter conteúdo e no máximo 5 MB.";
  return "";
}

export default function ApplicationForm() {
  const id = useId();
  const gate = useFormAvailability("careers");
  const [values, setValues] = useState<Values>({});
  const [errors, setErrors] = useState<Values>({});
  const [resume, setResume] = useState<File>();
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const website = useRef<HTMLInputElement>(null);
  const sending = useRef(false);
  const feedback = useRef<HTMLDivElement>(null);

  function update(name: string, value: string) {
    setValues(previous => ({ ...previous, [name]: value }));
    if (errors[name]) setErrors(previous => ({ ...previous, [name]: fieldError(name, value) }));
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current || status === "success") return;
    const form = event.currentTarget;
    const next: Values = {};
    for (const group of groups) for (const field of group.fields) { const error = fieldError(field.name, values[field.name] || ""); if (error) next[field.name] = error; }
    if (!values.representation) next.representation = "Selecione o tipo de representação.";
    const fileError = resumeError(resume);
    if (fileError) next.resume = fileError;
    if (!consent) next.privacyAcknowledged = "Confirme a ciência sobre o tratamento dos seus dados.";
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) { const control = form.elements.namedItem(first); if (control instanceof HTMLElement) control.focus(); else document.getElementById(`${id}-representation-interno`)?.focus(); return; }
    if (!gate.available) { setMessage("O envio ainda não está disponível. Nenhuma candidatura foi enviada."); setStatus("error"); return; }
    const data = new FormData();
    for (const [name, value] of Object.entries(values)) data.set(name, value.trim());
    data.set("privacyAcknowledged", "true"); data.set("privacyPolicyUrl", gate.privacyPolicyUrl);
    data.set("formToken", gate.token); data.set("website", website.current?.value || "");
    data.set("resume", resume!, resume!.name);
    sending.current = true; setStatus("sending"); setMessage("");
    try {
      await submitFormRequest("/api/careers", data);
      setStatus("success"); setMessage("Candidatura recebida. Suas informações e seu currículo foram encaminhados à equipe responsável.");
    } catch (error) {
      setStatus("error"); setMessage(error instanceof Error ? error.message : "Não foi possível confirmar o envio. Seus dados foram mantidos.");
    } finally { sending.current = false; feedback.current?.focus(); }
  }

  return <form onSubmit={submit} noValidate aria-label="Formulário de candidatura" aria-busy={status === "sending"} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
    <h2 className="text-xl font-bold text-slate-900">Sua candidatura</h2>
    <p className="mt-2 text-sm leading-6 text-slate-600">Os campos marcados com * são obrigatórios.</p>
    {!gate.available && <p role="status" className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-slate-700">{gate.loading ? "Verificando disponibilidade do envio…" : "O envio de candidaturas ainda não está disponível. A configuração de e-mail e a Política de Privacidade estão pendentes. Nenhum currículo será enviado nesta prévia."}</p>}
    <div aria-hidden="true" className="absolute -left-[10000px] h-0 overflow-hidden"><label>Deixe este campo vazio<input ref={website} name="website" tabIndex={-1} autoComplete="off" /></label></div>
    <fieldset disabled={status === "sending" || status === "success"} className="mt-7 min-w-0 space-y-7">
      <legend className="sr-only">Informações da candidatura</legend>
      {groups.map(group => <fieldset key={group.title} className="min-w-0 border-t border-slate-200 pt-5">
        <legend className="pr-3 text-base font-semibold text-slate-900">{group.title}</legend>
        <div className="grid min-w-0 gap-5 sm:grid-cols-2">
          {group.fields.map(field => <div key={field.name} className={`min-w-0 ${field.type === "textarea" ? "sm:col-span-2" : ""}`}>
            <label htmlFor={`${id}-${field.name}`} className="text-sm font-semibold text-slate-900">{field.label} <span aria-hidden="true">*</span></label>
            {field.type === "state" ? <select id={`${id}-${field.name}`} name={field.name} required value={values[field.name] || ""} onChange={event => update(field.name, event.target.value)} onBlur={() => setErrors(previous => ({ ...previous, [field.name]: fieldError(field.name, values[field.name] || "") }))} aria-invalid={!!errors[field.name]} aria-describedby={errors[field.name] ? `${id}-${field.name}-error` : undefined} className={inputStyle}><option value="">Selecione o estado</option>{states.map(state => <option key={state} value={state}>{state}</option>)}</select> : field.type === "textarea" ? <textarea id={`${id}-${field.name}`} name={field.name} required rows={4} maxLength={field.max} value={values[field.name] || ""} onChange={event => update(field.name, event.target.value)} onBlur={() => setErrors(previous => ({ ...previous, [field.name]: fieldError(field.name, values[field.name] || "") }))} aria-invalid={!!errors[field.name]} aria-describedby={`${id}-${field.name}-hint ${errors[field.name] ? `${id}-${field.name}-error` : ""}`} className={`${inputStyle} resize-y`} /> : <input id={`${id}-${field.name}`} name={field.name} type={field.type} autoComplete={"autoComplete" in field ? field.autoComplete : undefined} required maxLength={field.max} value={values[field.name] || ""} onChange={event => update(field.name, event.target.value)} onBlur={() => setErrors(previous => ({ ...previous, [field.name]: fieldError(field.name, values[field.name] || "") }))} aria-invalid={!!errors[field.name]} aria-describedby={errors[field.name] ? `${id}-${field.name}-error` : "hint" in field ? `${id}-${field.name}-hint` : undefined} className={inputStyle} />}
            <p id={`${id}-${field.name}-hint`} className="mt-1 text-sm leading-6 text-slate-500">{"hint" in field ? field.hint : ""}</p>
            {errors[field.name] && <p id={`${id}-${field.name}-error`} className="mt-1 text-sm text-red-700">{errors[field.name]}</p>}
          </div>)}
        </div>
      </fieldset>)}
      <fieldset className="border-t border-slate-200 pt-5" aria-describedby={errors.representation ? `${id}-representation-error` : undefined}>
        <legend className="pr-3 text-base font-semibold text-slate-900">Tipo de representação *</legend>
        <div className="grid gap-3 sm:grid-cols-2">{(["interno", "externo"] as const).map(value => <label key={value} htmlFor={`${id}-representation-${value}`} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-slate-300 p-3 text-sm leading-6 text-slate-700"><input id={`${id}-representation-${value}`} type="radio" name="representation" value={value} checked={values.representation === value} required onChange={() => { update("representation", value); setErrors(previous => ({ ...previous, representation: "" })); }} className="size-4 shrink-0 accent-(--color-primary) focus-visible:outline-2 focus-visible:outline-offset-4" />Representante comercial {value}</label>)}</div>
        {errors.representation && <p id={`${id}-representation-error`} className="mt-2 text-sm text-red-700">{errors.representation}</p>}
      </fieldset>
      <div className="border-t border-slate-200 pt-5">
        <label htmlFor={`${id}-resume`} className="flex items-center gap-2 text-base font-semibold text-slate-900"><Paperclip size={18} aria-hidden="true" />Currículo *</label>
        <input id={`${id}-resume`} name="resume" type="file" accept=".pdf,application/pdf" required aria-invalid={!!errors.resume} aria-describedby={`${id}-resume-hint ${errors.resume ? `${id}-resume-error` : ""}`} onChange={event => { const file = event.target.files?.[0]; setResume(file); setErrors(previous => ({ ...previous, resume: resumeError(file) })); }} className="mt-3 block w-full min-w-0 rounded-xl border border-slate-300 p-3 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:font-semibold file:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-primary)" />
        <p id={`${id}-resume-hint`} className="mt-2 text-sm text-slate-600">PDF · máximo de 5 MB. O arquivo será validado novamente no servidor.</p>
        {errors.resume && <p id={`${id}-resume-error`} className="mt-2 text-sm text-red-700">{errors.resume}</p>}
      </div>
      <div className="border-t border-slate-200 pt-5 text-sm leading-6 text-slate-600">
        <label htmlFor={`${id}-privacy`} className="flex items-start gap-3"><input id={`${id}-privacy`} name="privacyAcknowledged" type="checkbox" required disabled={!gate.privacyPolicyUrl} checked={consent} onChange={event => { setConsent(event.target.checked); setErrors(previous => ({ ...previous, privacyAcknowledged: "" })); }} aria-invalid={!!errors.privacyAcknowledged} aria-describedby={errors.privacyAcknowledged ? `${id}-privacy-error` : undefined} className="mt-1 size-4 shrink-0 accent-(--color-primary) focus-visible:outline-2 focus-visible:outline-offset-4" /><span>Estou ciente de que meus dados e currículo serão utilizados para analisar minha candidatura, conforme a Política de Privacidade.</span></label>
        {gate.privacyPolicyUrl ? <a href={gate.privacyPolicyUrl} className="mt-2 inline-flex min-h-11 items-center font-semibold text-(--color-primary) underline">Ler a Política de Privacidade</a> : <p className="mt-2">A política aprovada será disponibilizada antes da ativação do envio.</p>}
        {errors.privacyAcknowledged && <p id={`${id}-privacy-error`} className="mt-2 text-red-700">{errors.privacyAcknowledged}</p>}
      </div>
      <Button type="submit" disabled={!gate.available || status === "sending" || status === "success"} className="min-h-12 w-full gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-primary) disabled:cursor-not-allowed disabled:opacity-50 sm:w-fit">{status === "sending" ? <LoaderCircle size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Send size={18} aria-hidden="true" />}{status === "sending" ? "Enviando candidatura…" : "Enviar candidatura"}</Button>
    </fieldset>
    <div ref={feedback} tabIndex={-1} role={status === "error" ? "alert" : "status"} className="mt-4 text-sm leading-6 text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-4">{message}</div>
  </form>;
}
