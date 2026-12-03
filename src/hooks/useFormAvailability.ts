import { useEffect, useState } from "react";

interface FormAvailability { available: boolean; privacyPolicyUrl: string; token: string; loading: boolean }
export function useFormAvailability(kind: "quote" | "careers") {
  const [state, setState] = useState<FormAvailability>({ available: false, privacyPolicyUrl: "", token: "", loading: true });
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    fetch(`/api/forms?kind=${kind}`, { signal: controller.signal, cache: "no-store" })
      .then(async response => { if (!response.ok) throw new Error(); return await response.json(); })
      .then((data: unknown) => {
        if (!data || typeof data !== "object" || !("privacyPolicyUrl" in data) || !("available" in data) || !("token" in data)) throw new Error();
        let policy = "";
        try { if (new URL(String(data.privacyPolicyUrl)).protocol === "https:") policy = String(data.privacyPolicyUrl); } catch { /* Policy not yet configured. */ }
        if (!active) return;
        setState({ available: data.available === true && !!policy && typeof data.token === "string" && !!data.token,
          privacyPolicyUrl: policy, token: typeof data.token === "string" ? data.token : "", loading: false });
      }).catch(() => { if (active) setState({ available: false, privacyPolicyUrl: "", token: "", loading: false }); })
      .finally(() => window.clearTimeout(timeout));
    return () => { active = false; window.clearTimeout(timeout); controller.abort(); };
  }, [kind]);
  return state;
}
