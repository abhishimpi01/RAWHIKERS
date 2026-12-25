import { seo } from "@/lib/seo";
import { useText } from "@/lib/site-text";
import { Turnstile } from "@/components/turnstile";
import { useSite } from "@/components/rawhikers";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, Camera as Instagram, MessageCircle, Play as Youtube } from "lucide-react";

import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { submitContact } from "@/lib/leads.functions";
import { contactSchema, validationErrors } from "@/lib/lead-validation";
import { PageHero } from "@/components/rawhikers";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/contact")({
head: ({ matches }) => seo(matches, { meta: [{ title: "Contact Us | RawHikers" }, { name: "description", content: "Contact RawHikers and send a message to the team." }, { property: "og:title", content: "Contact Us | RawHikers" }, { property: "og:description", content: "Contact RawHikers and send a message to the team." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
component: Contact,
});

function Contact() {
  const tx = useText();

  const site = useSite();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => { setHydrated(true); }, []);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const submitting = useRef(false);
  const save = useServerFn(submitContact);
  const mutation = useMutation({ mutationFn: save });
  const error = (name: string) => errors[name] && <span className="text-sm text-red-800" id={`contact-${name}`}>{tx(errors[name]!)}</span>;
  const field = (name: string) => ({ name, "aria-invalid": Boolean(errors[name]), "aria-describedby": errors[name] ? `contact-${name}` : undefined });
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); if (submitting.current) return;
    const form = e.currentTarget;
    const input = Object.fromEntries(new FormData(form));
    const parsed = contactSchema.safeParse(input);
    setFormError(""); setSubmitted(false);
    if (!parsed.success) { setErrors(validationErrors(parsed.error)); return; }
    setErrors({}); submitting.current = true;
    try {
      const result = await mutation.mutateAsync({ data: input });
      if (result.ok) { setSubmitted(true); form.reset(); }
      else { setErrors(result.errors); setFormError(result.message); }
    } catch { setFormError("We couldn’t save your message. Please try again."); }
    finally { submitting.current = false; }
  };
  return <><PageHero eyebrow={tx("HOME / CONTACT")} title={tx("COME SAY HELLO.")} copy={tx("Questions about a trail, the weather or your first pair of trekking shoes?")} /><section className="contact-page section !mx-auto !max-w-[1500px] !gap-5">
    <div className="rounded-2xl border border-stone-200 bg-white p-6"><p className="mb-2 text-sm font-extrabold text-[#1F3D2B]">{tx("GET IN TOUCH")}</p><h2 className="!mb-4 !text-3xl">{site.address}</h2><p className="mb-4 text-sm"><a href={`mailto:${site.email}`}>{site.email}</a><br />{site.phone}<br />{tx("Mon–Sat, 10:00–18:00 IST")}</p><div className="social-buttons !gap-1"><a className="min-h-11 !text-sm" href={site.whatsapp}><MessageCircle />{" "}{tx("WhatsApp")}</a><a className="min-h-11 !text-sm" href={site.instagram}><Instagram />{" "}{tx("Instagram")}</a><a className="min-h-11 !text-sm" href={site.youtube}><Youtube />{" "}{tx("YouTube")}</a></div></div>
    <a className="relative isolate flex min-h-64 flex-col items-start justify-end gap-2 overflow-hidden rounded-2xl bg-[#1F3D2B] p-6 text-white" href="https://www.openstreetmap.org/?mlat=30.3165&mlon=78.0322#map=12/30.3165/78.0322" target="_blank" rel="noreferrer"><svg viewBox="0 0 450 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 -z-10 size-full" aria-hidden="true"><rect width="450" height="400" fill="#274b36" />{Array.from({length:11}, (_, i) => <path key={i} d={`M-20 ${65+i*26} Q110 ${-30+i*31} 237 ${70+i*25} T480 ${46+i*27}`} fill="none" stroke="#adcaba" strokeOpacity=".35" strokeWidth="1.5" />)}<path d="M-10 270 Q100 240 164 147 T489 109" fill="none" stroke="#CFE8F1" strokeOpacity=".66" strokeWidth="3" /><circle cx="227" cy="112" r="10" fill="#cc5500" stroke="white" strokeWidth="3" /></svg><div className="absolute inset-0 -z-10 bg-linear-to-t from-[#10271b] via-transparent" /><span className="text-sm font-bold text-[#CFE8F1]">30.3165° N · 78.0322° E</span><span className="flex items-center gap-2 text-lg font-extrabold">{tx("View Dehradun on the map")}{" "}<ArrowUpRight className="size-5" /></span></a>
    <form className="grid gap-3 !rounded-2xl border border-stone-200 !p-5" onSubmit={submit} onChange={() => setSubmitted(false)} aria-busy={mutation.isPending}><input name="website" aria-label="Leave this blank" tabIndex={-1} autoComplete="off" className="hidden" /><h3 className="!m-0 text-xl font-extrabold">{tx("Leave a message")}</h3><label className="grid gap-1 !m-0 text-sm font-bold">{tx("Your name")}<input className="min-h-11 !text-sm" required autoComplete="name" maxLength={200} {...field("name")} />{error("name")}</label><label className="grid gap-1 !m-0 text-sm font-bold">{tx("Email address")}<input className="min-h-11 !text-sm" required type="email" autoComplete="email" maxLength={255} {...field("email")} />{error("email")}</label><label className="grid gap-1 !m-0 text-sm font-bold">{tx("Message")}<textarea className="!text-sm" required rows={4} maxLength={2000} {...field("message")} />{error("message")}</label><Turnstile action="contact" resetKey={mutation.submittedAt} /><button className="button button--dark !m-0 !text-sm" disabled={!hydrated || mutation.isPending}>{mutation.isPending ? tx("Sending…") : tx("Send message")} <ArrowRight /></button>{formError && <p className="!m-0 text-sm text-red-800" role="alert">{tx(formError)}</p>}<p className="!m-0 text-sm" role="status">{submitted ? tx("Your message has been saved. Thank you.") : tx("Your message will be saved for the RawHikers team.")}</p></form>
  </section></>;
}
