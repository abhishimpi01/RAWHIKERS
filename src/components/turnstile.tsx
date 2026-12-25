import { useEffect, useRef } from "react";

const siteKey = import.meta.env["VITE_TURNSTILE_SITE_KEY"] as string | undefined;

// Adds a hidden "captcha" field to the surrounding form. Renders nothing until a site key is set.
export function Turnstile({ resetKey, action }: { resetKey: number; action: "enquiry" | "contact" }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!siteKey) return;
    const w = window as any;
    let id: string | undefined;
    const render = () => {
      if (!w.turnstile || !box.current || id !== undefined) return;
      id = w.turnstile.render(box.current, { sitekey: siteKey, action, "response-field-name": "captcha" });
    };
    if (!document.getElementById("cf-turnstile")) {
      const script = document.createElement("script");
      script.id = "cf-turnstile";
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      document.head.appendChild(script);
    }
    const timer = setInterval(() => { render(); if (id !== undefined) clearInterval(timer); }, 200);
    return () => { clearInterval(timer); if (id !== undefined) w.turnstile.remove(id); };
  }, [resetKey, action]); // a token works once, so each submission gets a fresh widget
  return siteKey ? <div ref={box} className="sm:col-span-2" /> : null;
}
