import { Check, Copy } from "lucide-react";
import { Fragment, useState, type ReactNode } from "react";
import { copyText } from "../lib/utils";

/* Lightweight markdown renderer for AI + notes content.
   Renders to React nodes (no dangerouslySetInnerHTML → XSS-safe). */

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = regex.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    const key = `${keyBase}-${i++}`;
    if (tok.startsWith("**")) out.push(<strong key={key} className="font-semibold text-ink">{tok.slice(2, -2)}</strong>);
    else if (tok.startsWith("`")) out.push(<code key={key} className="rounded-md bg-linesoft px-1.5 py-0.5 font-mono text-[0.85em] text-royal">{tok.slice(1, -1)}</code>);
    else if (tok.startsWith("[")) {
      const mm = /\[([^\]]+)\]\(([^)]+)\)/.exec(tok);
      if (mm) out.push(<a key={key} href={mm[2]} target="_blank" rel="noreferrer" className="font-medium text-royal underline underline-offset-2">{mm[1]}</a>);
      else out.push(tok);
    } else out.push(<em key={key}>{tok.slice(1, -1)}</em>);
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="group relative my-3 overflow-hidden rounded-xl border border-line bg-[#0d1024]">
      <div className="flex items-center justify-between border-b border-white/8 px-3.5 py-1.5">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">{lang || "code"}</span>
        <button
          onClick={async () => { if (await copyText(code)) { setCopied(true); setTimeout(() => setCopied(false), 1600); } }}
          className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Copy code">
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 font-mono text-[12.5px] leading-relaxed text-slate-200"><code>{code}</code></pre>
    </div>
  );
}

export function Markdown({ content, className }: { content: string; className?: string }) {
  const lines = content.split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) { buf.push(lines[i]); i++; }
      i++;
      blocks.push(<CodeBlock key={key++} code={buf.join("\n")} lang={lang} />);
      continue;
    }
    if (/^#{1,4}\s/.test(line)) {
      const level = line.match(/^#+/)![0].length;
      const text = line.replace(/^#+\s/, "");
      const cls = level === 1
        ? "font-display text-lg font-bold text-ink mt-1 mb-2"
        : level === 2
          ? "font-display text-[15px] font-bold text-ink mt-4 mb-1.5"
          : "font-display text-[13.5px] font-bold text-ink mt-3 mb-1";
      blocks.push(<div key={key++} className={cls}>{inline(text, `h${key}`)}</div>);
      i++;
      continue;
    }
    if (/^\s*[-*]\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s/.test(lines[i])) { items.push(lines[i].replace(/^\s*[-*]\s/, "")); i++; }
      blocks.push(
        <ul key={key++} className="my-2 space-y-1.5 pl-1">
          {items.map((it, j) => (
            <li key={j} className="flex gap-2.5 text-[13.5px] leading-relaxed text-ink2">
              <span className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-royal/70" aria-hidden />
              <span>{inline(it, `li${key}-${j}`)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }
    if (/^\s*\d+\.\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s/.test(lines[i])) { items.push(lines[i].replace(/^\s*\d+\.\s/, "")); i++; }
      blocks.push(
        <ol key={key++} className="my-2 space-y-1.5 pl-1">
          {items.map((it, j) => (
            <li key={j} className="flex gap-2.5 text-[13.5px] leading-relaxed text-ink2">
              <span className="mt-[1px] flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-royalsoft font-mono text-[11px] font-bold text-royal">{j + 1}</span>
              <span>{inline(it, `ol${key}-${j}`)}</span>
            </li>
          ))}
        </ol>
      );
      continue;
    }
    if (line.startsWith(">")) {
      const buf: string[] = [];
      while (i < lines.length && lines[i].startsWith(">")) { buf.push(lines[i].replace(/^>\s?/, "")); i++; }
      blocks.push(
        <blockquote key={key++} className="my-3 rounded-r-xl border-l-[3px] border-royal bg-royalsoft/60 px-4 py-2.5 text-[13.5px] italic leading-relaxed text-ink2">
          {buf.map((b, j) => <Fragment key={j}>{inline(b, `q${key}-${j}`)}{j < buf.length - 1 && <br />}</Fragment>)}
        </blockquote>
      );
      continue;
    }
    if (/^(-{3,}|\*{3,})$/.test(line.trim())) {
      blocks.push(<hr key={key++} className="my-4 border-line" />);
      i++;
      continue;
    }
    if (line.trim() === "") { i++; continue; }
    const buf: string[] = [line];
    i++;
    while (i < lines.length && lines[i].trim() !== "" && !/^(#{1,4}\s|```|\s*[-*]\s|\s*\d+\.\s|>)/.test(lines[i])) { buf.push(lines[i]); i++; }
    blocks.push(<p key={key++} className="my-2 text-[13.5px] leading-relaxed text-ink2">{buf.map((b, j) => <Fragment key={j}>{inline(b, `p${key}-${j}`)}{j < buf.length - 1 && " "}</Fragment>)}</p>);
  }

  return <div className={className}>{blocks}</div>;
}
