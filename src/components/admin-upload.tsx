import { supabase } from "@/integrations/supabase/client";

export function Upload({ label, onDone, onError }: { label: string; onDone: (url: string) => void; onError: (message: string) => void }) {
  return <input type="file" accept="image/*" aria-label={`Upload ${label}`} onChange={async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const path = `site/${Date.now()}.${file.name.split(".").pop()?.replace(/\W/g, "")}`;
    const { error } = await supabase.storage.from("rawhikers-media").upload(path, file);
    if (error) onError(error.message); else onDone(`/media/${path}`);
  }} />;
}
