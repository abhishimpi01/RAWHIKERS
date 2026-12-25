export async function captchaPassed(token: string, action: "enquiry" | "contact") {
  const secret = process.env["TURNSTILE_SECRET_KEY"];
  // Local development works without keys; the live site rejects if the secret is missing.
  if (!secret) return !import.meta.env.PROD;
  if (!token || token.length > 2048) return false;
  // Optional comma-separated list, for example your live domain.
  const hosts = (process.env["TURNSTILE_HOSTNAMES"] ?? "").split(",").map((h) => h.trim()).filter(Boolean);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST", body: new URLSearchParams({ secret, response: token }), signal: AbortSignal.timeout(8000),
    });
    const result = (await res.json()) as { success?: boolean; action?: string; hostname?: string };
    return result.success === true && result.action === action && (!hosts.length || hosts.includes(result.hostname ?? ""));
  } catch {
    return false;
  }
}

export async function sendLeadAlert(kind: "enquiry" | "contact", details: Record<string, unknown>) {
  const key = process.env["RESEND_API_KEY"];
  const to = process.env["ALERT_EMAIL_TO"];
  if (!key || !to) return;
  const text = Object.entries(details)
    .filter(([field, value]) => value && field !== "captcha" && field !== "website")
    .map(([field, value]) => `${field}: ${value}`).join("\n");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env["ALERT_EMAIL_FROM"] || "RawHikers <onboarding@resend.dev>",
      to, reply_to: details["email"], subject: `New RawHikers ${kind}`, text,
    }),
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`Alert email failed with status ${res.status}`);
}
