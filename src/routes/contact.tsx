import { PageBanner } from "@/components/page-banner";
import { Subscribe } from "@/components/community";
import { seo } from "@/lib/seo";
import { useText } from "@/lib/site-text";
import { Turnstile } from "@/components/turnstile";
import { useSite } from "@/components/rawhikers";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Camera as Instagram, Mail, MapPin, MessageCircle, Phone, Play as Youtube } from "lucide-react";

import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { submitContact } from "@/lib/leads.functions";
import { contactSchema, validationErrors } from "@/lib/lead-validation";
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
    // The subject travels at the top of the message, so admin shows and searches it.
    if (input["subject"] && String(input["message"]).trim()) input["message"] = `[${input["subject"]}] ${input["message"]}`;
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
  return <div className="cx"><PageBanner eyebrow={tx("GET IN TOUCH")} title={tx("Contact")} accent={tx("Us")} text={tx("Have a question, plan a trek or just say hello? We’d love to hear from you!")} imageKey="contact-hero-image" />
  <section className="cx-body">
    <div>
      <span className="cx-eyebrow">{tx("OUR CONTACT DETAILS")}</span><h2>{tx("Let’s Connect")}</h2><p>{tx("Reach out to us through any of the following channels. We’re here to help!")}</p>
      <ul className="cx-cards">
        <li><i><Phone /></i><span><b>{tx("Call Us")}</b><a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a><small>{tx("Mon – Sun, 9 AM – 8 PM")}</small></span></li>
        <li><i><Mail /></i><span><b>{tx("Email Us")}</b><a href={`mailto:${site.email}`}>{site.email}</a><small>{tx("We’ll get back to you soon.")}</small></span></li>
        <li><i><MapPin /></i><span><b>{tx("Our Office")}</b>{site.address}</span></li>
        <li><a href={site.instagram} aria-label="Instagram" target="_blank" rel="noreferrer"><Instagram /></a><a href={site.youtube} aria-label="YouTube" target="_blank" rel="noreferrer"><Youtube /></a><a href={site.whatsapp} aria-label="WhatsApp" target="_blank" rel="noreferrer"><MessageCircle /></a><span><b>{tx("Follow Us")}</b>@rawhikers</span></li>
      </ul>
      <p className="cx-script">{tx("Adventure Awaits!")}</p>
    </div>
    <form className="cx-form" onSubmit={submit} onChange={() => setSubmitted(false)} aria-busy={mutation.isPending}><input name="website" aria-label="Leave this blank" tabIndex={-1} autoComplete="off" className="hidden" /><div className="cx-wide"><span className="cx-eyebrow">{tx("SEND US A MESSAGE")}</span><h2>{tx("Drop Us a Message")}</h2><p>{tx("Fill in the form below and we’ll get back to you as soon as possible.")}</p></div><label className="grid gap-1 !m-0 text-sm font-bold">{tx("Your name")}<input className="min-h-11 !text-sm" required autoComplete="name" maxLength={200} {...field("name")} />{error("name")}</label><label className="grid gap-1 !m-0 text-sm font-bold">{tx("Email address")}<input className="min-h-11 !text-sm" required type="email" autoComplete="email" maxLength={255} {...field("email")} />{error("email")}</label><label className="cx-wide">{tx("Subject")}<select name="subject"><option value="">{tx("Select a subject")}</option>{["Trek information", "Upcoming departures", "Group booking", "Something else"].map((v) => <option key={v} value={v}>{tx(v)}</option>)}</select></label><label className="cx-wide">{tx("Your Message")}<textarea className="!text-sm" required rows={4} maxLength={2000} {...field("message")} />{error("message")}</label><Turnstile action="contact" resetKey={mutation.submittedAt} /><button className="button button--dark !m-0 !text-sm" disabled={!hydrated || mutation.isPending}>{mutation.isPending ? tx("Sending…") : tx("Send Message")} <ArrowRight /></button>{formError && <p className="!m-0 text-sm text-red-800" role="alert">{tx(formError)}</p>}<p className="!m-0 text-sm" role="status">{submitted ? tx("Your message has been saved. Thank you.") : tx("Your message will be saved for the RawHikers team.")}</p></form>
  </section>
  <section className="cx-map">
    <div>
      <span className="cx-eyebrow">{tx("FIND US")}</span><h2>{tx("Our Base Location")}</h2><p>{tx("Visit us at our office, or connect with us online.")}</p>
      <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.address)}`} target="_blank" rel="noreferrer"><MapPin className="size-4" />{tx("Get Directions")} <ArrowRight className="size-4" /></a>
    </div>
    <iframe title="Map of our office" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${encodeURIComponent(site.address)}&output=embed`} />
  </section>
  <Subscribe /></div>;
}
