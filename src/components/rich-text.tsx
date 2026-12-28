import type { ComponentProps, ReactNode } from "react";

// Shows typed line breaks, "- " / "• " bullets and "1." numbered lines as written.
export function RichText({ text, className = "", ...props }: { text: string } & ComponentProps<"div">) {
  const blocks: { type: "p" | "ul" | "ol"; lines: string[]; start: number }[] = [];
  for (const raw of text.replace(/\s+•\s+/g, "\n• ").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const bullet = /^[-•*]\s+(.*)/.exec(line);
    const number = /^(\d{1,2})[.)]\s+(.*)/.exec(line);
    const type = bullet ? "ul" : number ? "ol" : "p";
    const content = bullet?.[1] ?? number?.[2] ?? line;
    const last = blocks[blocks.length - 1];
    if (type !== "p" && last?.type === type) last.lines.push(content);
    else blocks.push({ type, lines: [content], start: Number(number?.[1] ?? 1) });
  }
  return (
    <div className={`rich-text ${className}`} {...props}>
      {blocks.map((b, i): ReactNode => {
        if (b.type === "p") return <p key={i}>{b.lines[0]}</p>;
        const items = b.lines.map((l, j) => <li key={j}>{l}</li>);
        return b.type === "ul" ? <ul key={i}>{items}</ul> : <ol key={i} start={b.start}>{items}</ol>;
      })}
    </div>
  );
}
