import { quoteFormConfig } from "../data/site";
import { submitFormRequest } from "./formRequests";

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
  formToken: string;
  website: string;
}

export async function submitQuoteRequest(request: QuoteRequest): Promise<void> {
  if (!quoteFormConfig.endpoint.trim()) {
    throw new Error("O envio de solicitações ainda não está disponível.");
  }

  return submitFormRequest(quoteFormConfig.endpoint, request);
}
