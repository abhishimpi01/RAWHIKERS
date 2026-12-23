import { createServerFn } from "@tanstack/react-start";

// Storage stays private: the server signs only the two logo files named in site_settings.
export const getLogoUrls = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    const { data } = await db.from("site_settings").select("logo_url, logo_on_dark_url").maybeSingle();
    const sign = async (path?: string) => path?.startsWith("branding/")
      ? ((await db.storage.from("rawhikers-media").createSignedUrl(path, 604800)).data?.signedUrl as string | undefined)
      : undefined;
    return { light: await sign(data?.logo_url), dark: await sign(data?.logo_on_dark_url) };
  } catch {
    return { light: undefined, dark: undefined }; // no service key: keep the bundled logo
  }
});
