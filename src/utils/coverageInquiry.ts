// A customer's inquiry location is context, never confirmation of coverage.
export function formatCoverageLocation(city: string, state = "", locality = "") {
  const municipality = [city.trim(), state.trim()].filter(Boolean).join(" / ");
  return (locality.trim() ? `${locality.trim()} — ${municipality}` : municipality).slice(0, 180);
}

// Keep the location in the existing message too, for endpoint integrations
// that forward only the original message field. The editable message is intact.
export function inquiryMessage(message: string, serviceLocation: string) {
  const location = serviceLocation.trim();
  return [location ? `Cidade/localidade para consulta de atendimento: ${location}` : "", message.trim()].filter(Boolean).join("\n\n");
}
