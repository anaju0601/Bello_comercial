export async function submitFormRequest(endpoint: string, body: FormData | object): Promise<void> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 45000);
  try {
    const multipart = body instanceof FormData;
    const response = await fetch(endpoint, { method: "POST", signal: controller.signal,
      headers: multipart ? undefined : { "Content-Type": "application/json" }, body: multipart ? body : JSON.stringify(body) });
    const result: unknown = await response.json();
    if (response.ok && result && typeof result === "object" && "accepted" in result && result.accepted === true) return;
    if (result && typeof result === "object" && "message" in result && typeof result.message === "string") throw new Error(result.message);
    throw new Error("O servidor não confirmou o recebimento. Tente novamente.");
  } catch (error) {
    if (error instanceof TypeError || (error instanceof DOMException && error.name === "AbortError")) {
      throw new Error("Não foi possível confirmar o envio. Seus dados foram mantidos. Antes de reenviar, confira se a equipe já recebeu sua solicitação.", { cause: error });
    }
    throw error;
  } finally { window.clearTimeout(timeout); }
}
