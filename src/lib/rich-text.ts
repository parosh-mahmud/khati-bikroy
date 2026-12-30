import sanitizeHtml from "sanitize-html";

const color = [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i];
const align = { "text-align": [/^(left|center|right|justify)$/] };

const options: sanitizeHtml.IOptions = {
  allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "s", "h2", "h3", "h4", "ul", "ol", "li", "blockquote", "hr", "a", "span", "img"],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt"],
    ol: ["start"],
    "*": ["style"],
  },
  allowedStyles: {
    p: align,
    h2: align,
    h3: align,
    h4: align,
    span: { color, "background-color": color, "font-size": [/^(0?\.\d+|1(\.\d+)?|2(\.\d+)?)em$/] },
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowProtocolRelative: false,
  transformTags: {
    // other sites open in a new tab; pages of this store open in place
    a: (tagName, { href = "" }): sanitizeHtml.Tag => ({
      tagName,
      attribs: /^https?:/i.test(href) ? { href, target: "_blank", rel: "noopener noreferrer" } : { href },
    }),
  },
  // pictures only from our own uploads
  exclusiveFilter: (f) => f.tag === "img" && !/^\/uploads\/[\w-]+\.\w+$/.test(f.attribs.src ?? ""),
};

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Safe HTML for a product's summary or description. Texts written before the editor
 * existed are plain text; their line breaks are kept.
 */
export function descriptionToHtml(text: string | null | undefined): string {
  const raw = text?.trim() ?? "";
  if (!raw) return "";
  const html = /^<(p|h[1-6]|ul|ol|blockquote|hr|img)[\s>/]/i.test(raw)
    ? raw
    : raw
        .split(/\n\s*\n/)
        .map((p) => `<p>${escape(p).replace(/\r?\n/g, "<br>")}</p>`)
        .join("");
  const clean = sanitizeHtml(html, options).replace(/(<p[^>]*><\/p>\s*)+$/, ""); // no blank lines at the end
  const empty = !/<(img|hr)\b/.test(clean) && !clean.replace(/<[^>]*>|&nbsp;/g, "").trim();
  return empty ? "" : clean;
}

/** The same text without any formatting, for places that can't show it, like search results. */
export function richTextToPlain(text: string | null | undefined): string {
  const spaced = descriptionToHtml(text).replace(/<br\s*\/?>|<\/(p|li|h[2-4]|blockquote)>/g, "$& ");
  return sanitizeHtml(spaced, { allowedTags: [], allowedAttributes: {} })
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}
