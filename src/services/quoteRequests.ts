import { quoteFormConfig } from "../data/site";

export interface QuoteRequest {
  fullName: string;
  company: string;
  phone: string;
  email: string;
  serviceLocation: string;
  message: string;
  privacyAcknowledged: boolean;
  marketingOptIn: boolean;
  privacyPolicyUrl: string;
}

export async function submitQuoteRequest(request: QuoteRequest): Promise<void> {
  if (!quoteFormConfig.endpoint.trim()) {
    throw new Error("O envio de solicitações ainda não está disponível.");
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(quoteFormConfig.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal: controller.signal,
    });
    const result: unknown = await response.json();

    if (
      !response.ok ||
      typeof result !== "object" ||
      result === null ||
      !("accepted" in result) ||
      result.accepted !== true
    ) {
      throw new Error("Submission was not confirmed.");
    }
  } catch {
    throw new Error(
      "Não foi possível confirmar o envio. Seus dados foram mantidos para você tentar novamente.",
    );
  } finally {
    window.clearTimeout(timeout);
  }
}
