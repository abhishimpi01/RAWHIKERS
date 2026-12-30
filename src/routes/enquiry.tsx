import { PageBanner } from "@/components/page-banner";
import { Subscribe } from "@/components/community";
import { formatDuration } from "@/lib/trek-rules";
import { seo } from "@/lib/seo";
import { useText } from "@/lib/site-text";
import { Turnstile } from "@/components/turnstile";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { ArrowRight, CircleCheck, Mountain, Send, ShieldCheck, Users, Zap } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchTreks } from "@/lib/live-treks";

import { useServerFn } from "@tanstack/react-start";
import { queryOptions, useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { getEnquiryOptions, submitEnquiry } from "@/lib/leads.functions";
import { enquirySchema, validationErrors } from "@/lib/lead-validation";

const optionsQuery = queryOptions({ queryKey: ["enquiry-options"], queryFn: () => getEnquiryOptions(), staleTime: 0 });
import { TrailPhoto, PageHero } from "@/components/rawhikers";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { validateEnquiry } from "@/lib/trek-rules";

export const Route = createFileRoute("/enquiry")({
validateSearch: z.object({ trek: z.string().optional() }),
loader: ({ context }) => context.queryClient.ensureQueryData(optionsQuery),
errorComponent: () => <section className="section"><h1>We couldn’t load trek choices.</h1><p>Please reload the page to try again.</p></section>,
notFoundComponent: () => <section className="section"><h1>Enquiry page not found.</h1></section>,
head: ({ matches }) => seo(matches, { meta: [{ title: "Trek Enquiry | RawHikers" }, { name: "description", content: "Send your trek enquiry to RawHikers. No booking or payment is made." }, { property: "og:title", content: "Trek Enquiry | RawHikers" }, { property: "og:description", content: "Send your trek enquiry to RawHikers. No booking or payment is made." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
component: Enquiry,
});

function Enquiry() {
  const tx = useText();

  const params = Route.useSearch();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => { setHydrated(true); }, []);
  const { data: choices } = useSuspenseQuery(optionsQuery);
  const pre = choices.treks.find(t => t.slug === params.trek);
  const [selectedTrek, setSelectedTrek] = useState(pre?.slug ?? "");
  useEffect(() => { setSelectedTrek(choices.treks.find(t => t.slug === params.trek)?.slug ?? ""); }, [params.trek, choices.treks]);
  const save = useServerFn(submitEnquiry);
  const mutation = useMutation({ mutationFn: save });
  const submitting = useRef(false);
  const [formError, setFormError] = useState("");
  const [discarded, setDiscarded] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState<{ id: string; time: string } | null>(null);
  const confirmation = useRef<HTMLElement>(null);
  useEffect(() => { if (success) confirmation.current?.focus(); }, [success]);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting.current) return;
    const form = e.currentTarget;
    const fd = new FormData(form);
    const input = Object.fromEntries(fd);
    const parsed = enquirySchema.safeParse(input);
    const next = { ...validateEnquiry(fd), ...(parsed.success ? {} : validationErrors(parsed.error)) };
    setErrors(next); setFormError("");
    if (Object.keys(next).length) {
      form.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`)?.focus(); return;
    }
    submitting.current = true;
    try {
      const result = await mutation.mutateAsync({ data: input });
      if (!result.ok) { setErrors(result.errors); setFormError(result.message); }
      else if (result.reference && result.time) setSuccess({ id: result.reference, time: new Date(result.time).toLocaleString("en-IN") });
      else setDiscarded(true);
    } catch { setFormError("We couldn’t save your enquiry. Please try again."); }
    finally { submitting.current = false; }
  };
  if (discarded) return <section className="success"><h1>{tx("Thank you for your message.")}</h1></section>;
  if (success) return <section className="success" ref={confirmation} tabIndex={-1}><CircleCheck /><span className="eyebrow">{tx("ENQUIRY RECEIVED")}</span><h1>{tx("THE FIRST STEP IS DONE.")}</h1><p>{tx("Your enquiry has been saved. No booking was made and no payment was taken.")}</p><div><small>{tx("ENQUIRY ID")}</small><b>{success.id}</b><small>{tx("SUBMITTED")}</small><b>{success.time}</b></div><Link className="button button--dark" to="/treks">{tx("Explore more treks")}{" "}<ArrowRight /></Link></section>;
  const fieldClass = "min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-normal aria-invalid:border-red-700";
  const field = (name: string) => ({ name, required: true, className: fieldClass, "aria-invalid": Boolean(errors[name]), "aria-describedby": errors[name] ? `enquiry-${name}` : undefined });
  const error = (name: string) => errors[name] && <span className="text-sm font-medium text-red-800" id={`enquiry-${name}`}>{tx(errors[name]!)}</span>;
  return <div className="cx"><PageBanner eyebrow={tx("PLAN YOUR NEXT ADVENTURE")} title={tx("Enquiry")} text={tx("Have a specific trek in mind? Want more details? Drop us an enquiry and we’ll get back to you soon.")} imageKey="enquiry-hero-image" />
    <section className="cx-body">
      <div>
        <span className="cx-eyebrow">{tx("WHY ENQUIRE WITH US?")}</span><h2>{tx("Let’s Plan Your Next Trek Together")}</h2><p>{tx("Get personalised trek recommendations, check availability and ask any questions.")}</p>
        <ul className="cx-cards">
          {([[Mountain, "Expert Guidance", "Get the best trek suggestions"], [Zap, "Quick Response", "We reply within 24 hours"], [Users, "Trusted by Trekkers", "Be a part of our growing community"], [ShieldCheck, "Safe & Memorable Journeys", "Travel with confidence"]] as const).map(([Icon, title, note]) => <li key={title}><i><Icon /></i><span><b>{tx(title)}</b><small>{tx(note)}</small></span></li>)}
        </ul>
        <p className="cx-script">{tx("Adventure Awaits!")}</p>
      </div>
      <form className="cx-form cx-form--enquiry" onSubmit={submit} noValidate aria-busy={mutation.isPending}>
        <input name="website" aria-label="Leave this blank" tabIndex={-1} autoComplete="off" className="hidden" />
        <header className="cx-wide"><h2><Send />{tx("Enquiry Form")}</h2><p>{tx("Fill in the details below and we’ll get back to you soon.")}</p></header>
        {([["name", "Full name", "text", "name"], ["phone", "Mobile", "tel", "tel"], ["email", "Email", "email", "email"] ] as const).map(([name, label, type, autoComplete]) => <label className="grid content-start gap-2 text-sm font-bold" key={name}>{label} *<input {...field(name)} type={type} autoComplete={autoComplete} />{error(name)}</label>)}
        <label className="grid content-start gap-2 text-sm font-bold">{tx("Trek interested in *")}<select {...field("trek")} value={selectedTrek} onChange={e => setSelectedTrek(e.target.value)}><option value="">{tx("Select a trek")}</option>{choices.treks.map(t => <option key={t.slug} value={t.slug}>{t.name}</option>)}</select>{error("trek")}</label>
        <label className="grid content-start gap-2 text-sm font-bold">{tx("Preferred month *")}<select {...field("month")}><option value="">{tx("Select month")}</option>{choices.months.map(m => <option key={m.name} value={m.name}>{new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" }).format(Date.UTC(2026, m.month_number - 1, 1))}</option>)}</select>{error("month")}</label>
        <label className="grid content-start gap-2 text-sm font-bold">{tx("Number of participants *")}<input {...field("participants")} type="number" min="1" max="50" step="1" />{error("participants")}</label>
        <label className="grid gap-2 text-sm font-bold sm:col-span-2">{tx("Message")}{" "}<textarea name="message" className={fieldClass} rows={4} maxLength={2000} aria-invalid={Boolean(errors["message"])} aria-describedby={errors["message"] ? "enquiry-message" : undefined} placeholder={tx("Share your experience, questions or preferred dates.")} />{error("message")}</label>
        <p className="flex gap-2 rounded-lg bg-[#CFE8F1] p-3 text-sm text-[#1F3D2B] sm:col-span-2"><ShieldCheck className="size-5 shrink-0" />{" "}{tx("Your enquiry will be saved. It does not reserve a place or take payment.")}</p>
        <Turnstile action="enquiry" resetKey={mutation.submittedAt} />
        <button className="button button--dark !text-sm sm:col-span-2" disabled={!hydrated || mutation.isPending}>{mutation.isPending ? tx("Sending…") : tx("Send Enquiry")} <ArrowRight /></button>
        {formError && <p className="text-sm text-red-800 sm:col-span-2" role="alert">{tx(formError)}</p>}
      </form>
    </section>
    <Subscribe /></div>;
}
