import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const MB = 1024 * 1024;
const rules = (name: string) =>
  name === "hero" ? { width: 1600, height: 800, hint: "Landscape, at least 1600 × 800 px (Full HD 1920 × 1080 is ideal)" }
  : name.startsWith("logo") ? { width: 400, height: 80, hint: "Wide logo, at least 400 × 80 px (660 × 170 is ideal), transparent PNG" }
  : name.startsWith("avatar") ? { width: 200, height: 200, hint: "Square, at least 200 × 200 px" }
  : { width: 1200, height: 700, hint: "Landscape, at least 1200 × 700 px (1920 × 1280 is ideal)" };

export function Upload({ name, onDone, onError }: { name: string; onDone: (url: string) => void; onError: (message: string) => void }) {
  const rule = rules(name);
  const [status, setStatus] = useState<{ text: string; bad?: boolean }>({ text: "" });
  const fail = (text: string) => { setStatus({ text, bad: true }); onError(text); };
  const upload = async (file: File) => {
    onError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return fail("Use a JPG, PNG or WebP image.");
    if (file.size > 25 * MB) return fail("This file is over 25 MB. Choose a smaller one.");
    setStatus({ text: "Uploading…" });
    const image = await createImageBitmap(file).catch(() => null);
    if (!image) return fail("This image couldn’t be read.");
    if (image.width < rule.width || image.height < rule.height) return fail(`This image is ${image.width} × ${image.height} px. ${rule.hint}.`);
    let body: Blob = file;
    // Very large photos are scaled to 2560 px wide, which stays sharp on HD screens.
    if (image.width > 2560 || file.size > 5 * MB) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.min(image.width, 2560);
      canvas.height = Math.round((image.height * canvas.width) / image.width);
      canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
      body = (await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", 0.85))) ?? file;
    }
    if (body.size > 5 * MB) return fail("The image is still over 5 MB. Choose a smaller one.");
    const path = `site/${Date.now()}.${body.type.split("/")[1]}`;
    const { error } = await supabase.storage.from("rawhikers-media").upload(path, body, { contentType: body.type });
    if (error) return fail(error.message);
    setStatus({ text: "Uploaded. Click Save to publish it." });
    onDone(`/media/${path}`);
  };
  return (
    <span className="grid gap-1 font-normal">
      <label className="inline-flex min-h-11 w-fit cursor-pointer items-center rounded-md border border-[#1F3D2B] bg-white px-4 font-bold text-[#1F3D2B] focus-within:ring-2">
        Upload image
        <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp" onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void upload(file); }} />
      </label>
      <span className="text-xs text-stone-600">{rule.hint}. JPG, PNG or WebP.</span>
      <span role="status" className={`text-xs ${status.bad ? "text-red-800" : "text-green-800"}`}>{status.text}</span>
    </span>
  );
}
