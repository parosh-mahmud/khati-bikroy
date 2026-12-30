"use client";

import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import { BackgroundColor, Color, FontSize, TextStyle } from "@tiptap/extension-text-style";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useState } from "react";
import { shrinkPhoto } from "@/lib/shrink-photo";
import { inputCls } from "./AdminUI";

const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3, 4] },
    code: false,
    codeBlock: false,
    link: { openOnClick: false, defaultProtocol: "https" },
  }),
  TextAlign.configure({ types: ["heading", "paragraph"] }),
  TextStyle,
  Color,
  BackgroundColor,
  FontSize,
  Image,
];

/** Turns what an admin types into a link: a page here, a site, an email or a phone number. */
export function toHref(text: string) {
  const t = text.trim();
  if (!t) return "";
  if (/^(https?:|mailto:|tel:|\/(?!\/))/i.test(t)) return t;
  if (/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(t)) return `mailto:${t}`;
  if (/^\+?[\d\s-]{6,}$/.test(t)) return `tel:${t.replace(/[\s-]/g, "")}`;
  return /^[\w-]+(\.[\w-]+)+([/?#]\S*)?$/.test(t) ? `https://${t}` : "";
}

function Btn({ label, active, disabled, onClick, children }: { label: string; active?: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()} // keep the text selected
      onClick={onClick}
      className={`grid h-8 min-w-8 place-items-center rounded px-1.5 text-sm disabled:opacity-30 ${active ? "bg-paddy text-white" : "hover:bg-paddy-light"}`}
    >
      {children}
    </button>
  );
}

const Sep = () => <span className="mx-1 h-5 w-px bg-gray-300" aria-hidden="true" />;

const DEFAULT_COLOR = "#b5532c";
const DEFAULT_HIGHLIGHT = "#fde68a";

/** The color box only takes #rrggbb; saved text comes back as rgb(). */
function hexOr(color: string, fallback: string) {
  if (/^#[0-9a-f]{6}$/i.test(color)) return color;
  const rgb = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(color);
  return rgb ? `#${rgb.slice(1, 4).map((n) => Number(n).toString(16).padStart(2, "0")).join("")}` : fallback;
}

const alignIcon = { left: "M4 6h16M4 12h10M4 18h13", center: "M4 6h16M7 12h10M5 18h14", right: "M4 6h16M10 12h10M7 18h13", justify: "M4 6h16M4 12h16M4 18h16" };

/** compact: for a few lines of text, without headings, quotes, lines and pictures. */
export function RichTextEditor({ label, initialHtml, compact = false, onChange }: { label: string; initialHtml: string; compact?: boolean; onChange: (html: string) => void }) {
  const editor = useEditor({
    extensions,
    content: initialHtml,
    immediatelyRender: false, // rendered on the server first
    editorProps: { attributes: { class: `rich-text ${compact ? "min-h-20" : "min-h-48"} px-4 py-3 text-sm outline-none`, role: "textbox", "aria-multiline": "true", "aria-label": label } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  // the toolbar follows the editor's state, so it can only start once the editor exists
  return editor ? <EditorBox editor={editor} compact={compact} /> : <div className={`${compact ? "h-32" : "h-64"} animate-pulse rounded-lg bg-gray-100`} />;
}

function EditorBox({ editor, compact }: { editor: Editor; compact: boolean }) {
  const [link, setLink] = useState<string | null>(null); // text in the link box; null = closed
  const [note, setNote] = useState("");
  const [uploading, setUploading] = useState(false);

  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
        bold: e.isActive("bold"),
        italic: e.isActive("italic"),
        underline: e.isActive("underline"),
        strike: e.isActive("strike"),
        block: e.isActive("heading", { level: 2 }) ? "2" : e.isActive("heading", { level: 3 }) ? "3" : e.isActive("heading", { level: 4 }) ? "4" : "0",
        size: String(e.getAttributes("textStyle").fontSize ?? ""),
        color: String(e.getAttributes("textStyle").color ?? ""),
        background: String(e.getAttributes("textStyle").backgroundColor ?? ""),
        bullet: e.isActive("bulletList"),
        ordered: e.isActive("orderedList"),
        quote: e.isActive("blockquote"),
        link: e.isActive("link"),
        align: (["center", "right", "justify"] as const).find((a) => e.isActive({ textAlign: a })) ?? "left",
        canUndo: e.can().undo(),
        canRedo: e.can().redo(),
    }),
  });

  const run = () => editor.chain().focus();

  function applyLink() {
    const href = toHref(link ?? "");
    if (!href) return setNote("Write a full link, like khatibikroy.com/products or https://...");
    if (editor.state.selection.empty && !editor.isActive("link")) {
      // nothing selected: the address itself becomes the text
      run().insertContent({ type: "text", text: link!.trim(), marks: [{ type: "link", attrs: { href } }] }).run();
    } else {
      run().extendMarkRange("link").setLink({ href }).run();
    }
    setLink(null);
    setNote("");
  }

  async function addPicture(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setNote("");
    try {
      const body = new FormData();
      body.append("file", await shrinkPhoto(file));
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (res.ok) run().setImage({ src: data.url }).run();
      else setNote(data.error ?? "Upload failed");
    } catch {
      setNote("Upload failed. Check your connection and try again.");
    } finally {
      setUploading(false);
    }
  }

  const swatch = "h-6 w-6 cursor-pointer";
  const select = "h-8 rounded border border-gray-300 bg-white px-1 text-xs";

  return (
    <div className="rounded-lg border border-gray-300 bg-white focus-within:border-paddy focus-within:ring-2 focus-within:ring-paddy/20">
      <div role="toolbar" aria-label="Text formatting" className="flex flex-wrap items-center gap-0.5 rounded-t-lg border-b border-gray-200 bg-gray-50 p-1.5">
        {!compact && <select aria-label="Text type" className={select} value={s.block} onChange={(e) => {
          const level = Number(e.target.value);
          if (level) run().setHeading({ level: level as 2 | 3 | 4 }).run();
          else run().setParagraph().run();
        }}>
          <option value="0">Normal text</option>
          <option value="2">Heading 1</option>
          <option value="3">Heading 2</option>
          <option value="4">Heading 3</option>
        </select>}
        <select aria-label="Text size" className={select} value={s.size} onChange={(e) => (e.target.value ? run().setFontSize(e.target.value).run() : run().unsetFontSize().run())}>
          <option value="0.85em">Small</option>
          <option value="">Medium</option>
          <option value="1.25em">Large</option>
          <option value="1.6em">Extra large</option>
        </select>
        <Sep />
        <Btn label="Bold (Ctrl+B)" active={s.bold} onClick={() => run().toggleBold().run()}><b>B</b></Btn>
        <Btn label="Italic (Ctrl+I)" active={s.italic} onClick={() => run().toggleItalic().run()}><i className="font-serif">I</i></Btn>
        <Btn label="Underline (Ctrl+U)" active={s.underline} onClick={() => run().toggleUnderline().run()}><u>U</u></Btn>
        <Btn label="Strikethrough" active={s.strike} onClick={() => run().toggleStrike().run()}><s>S</s></Btn>
        <Sep />
        <Btn label="Text color on or off" onClick={() => (s.color ? run().unsetColor().run() : run().setColor(DEFAULT_COLOR).run())}>
          <span style={{ color: s.color || DEFAULT_COLOR }} className="font-bold">A</span>
        </Btn>
        <input type="color" title="Choose text color" aria-label="Choose text color" className={swatch} value={hexOr(s.color, DEFAULT_COLOR)} onChange={(e) => editor.chain().setColor(e.target.value).run()} />
        <Btn label="Highlight on or off" onClick={() => (s.background ? run().unsetBackgroundColor().run() : run().setBackgroundColor(DEFAULT_HIGHLIGHT).run())}>
          <span style={{ backgroundColor: s.background || DEFAULT_HIGHLIGHT }} className="px-1">A</span>
        </Btn>
        <input type="color" title="Choose highlight color" aria-label="Choose highlight color" className={swatch} value={hexOr(s.background, DEFAULT_HIGHLIGHT)} onChange={(e) => editor.chain().setBackgroundColor(e.target.value).run()} />
        <Sep />
        <Btn label="Bullet list" active={s.bullet} onClick={() => run().toggleBulletList().run()}>•≡</Btn>
        <Btn label="Numbered list" active={s.ordered} onClick={() => run().toggleOrderedList().run()}>1≡</Btn>
        {!compact && <>
          <Btn label="Quote" active={s.quote} onClick={() => run().toggleBlockquote().run()}>❝</Btn>
          <Btn label="Line" onClick={() => run().setHorizontalRule().run()}>―</Btn>
        </>}
        <Sep />
        {(["left", "center", "right", "justify"] as const).map((a) => (
          <Btn key={a} label={`Align ${a}`} active={s.align === a} onClick={() => run().setTextAlign(a).run()}>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d={alignIcon[a]} /></svg>
          </Btn>
        ))}
        <Sep />
        <Btn label="Link" active={s.link || link !== null} onClick={() => setLink(link === null ? String(editor.getAttributes("link").href ?? "") : null)}>🔗</Btn>
        {!compact && <label title="Add picture" className="grid h-8 min-w-8 cursor-pointer place-items-center rounded px-1.5 text-sm hover:bg-paddy-light focus-within:ring-2 focus-within:ring-paddy/40">
          {uploading ? "…" : "🖼"}
          <input type="file" aria-label="Add picture" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" disabled={uploading} onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            void addPicture(file);
          }} />
        </label>}
        <Sep />
        <Btn label="Clear formatting" onClick={() => run().unsetAllMarks().clearNodes().unsetTextAlign().run()}>T✕</Btn>
        <Btn label="Undo (Ctrl+Z)" disabled={!s.canUndo} onClick={() => run().undo().run()}>↶</Btn>
        <Btn label="Redo (Ctrl+Y)" disabled={!s.canRedo} onClick={() => run().redo().run()}>↷</Btn>
      </div>

      {link !== null && (
        <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 bg-gray-50 p-2 text-xs">
          <input
            autoFocus
            aria-label="Link address"
            className={`${inputCls} min-w-40 flex-1`}
            value={link}
            placeholder="https://... , /products, phone or email"
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault(); // don't save the whole product
                applyLink();
              }
              if (e.key === "Escape") setLink(null);
            }}
          />
          <button type="button" className="rounded-lg bg-paddy px-3 py-2 font-semibold text-white" onClick={applyLink}>Add link</button>
          {s.link && (
            <button type="button" className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-clay" onClick={() => {
              run().extendMarkRange("link").unsetLink().run();
              setLink(null);
            }}>
              Remove link
            </button>
          )}
        </div>
      )}
      {note && <p role="alert" className="border-b border-gray-200 px-3 py-2 text-xs text-clay">{note}</p>}
      <EditorContent editor={editor} className="max-h-[32rem] overflow-y-auto" />
    </div>
  );
}
