import { type FormEvent, useState } from "react";
import { ArrowRight, Send } from "lucide-react";
import { subscribe } from "@/lib/subscribe.functions";
import { useText } from "@/lib/site-text";

export function Subscribe() {
  const t = useText();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setBusy(true); setMessage("");
    try {
      const result = await subscribe({ data: { email: String(fd.get("email")), website: String(fd.get("website")) } });
      if (result.ok) form.reset();
      setMessage(result.ok ? t("Thank you, you’re on the list.") : t("Enter a valid email address."));
    } catch {
      setMessage(t("We couldn’t subscribe you. Please try again."));
    }
    setBusy(false);
  };
  return (
    <section className="subscribe">
      <Send aria-hidden="true" />
      <div><h2>{t("Join the RawHikers Community")}</h2><p>{t("Get trek updates, stories and more.")}</p></div>
      <form onSubmit={send}>
        <input name="email" type="email" required maxLength={254} aria-label="Email address" placeholder={t("Enter your email")} />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button disabled={busy}>{t("Subscribe")} <ArrowRight className="size-4" /></button>
        <p role="status">{message}</p>
      </form>
    </section>
  );
}
