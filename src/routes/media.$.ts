import { createFileRoute } from "@tanstack/react-router";

// The bucket stays private: only website images in these two folders are served.
export const Route = createFileRoute("/media/$")({
  server: { handlers: { GET: async ({ params }) => {
    const path = params._splat ?? "";
    if (!/^(site|branding)\/[\w.-]+$/.test(path)) return new Response("Not found", { status: 404 });
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin.storage.from("rawhikers-media").download(path);
    if (!data) return new Response("Not found", { status: 404 });
    return new Response(data, { headers: { "Content-Type": data.type, "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "sandbox" } });
  } } },
});
