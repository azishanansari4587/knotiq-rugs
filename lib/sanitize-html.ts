import sanitizeHtml from "sanitize-html";

export const ALLOWED_TAGS = [
  "h1", "h2", "h3", "h4", "h5", "h6",
  "p", "br", "hr",
  "strong", "b", "em", "i", "u", "s", "strike", "del", "mark", "code", "pre",
  "blockquote", "cite",
  "ul", "ol", "li",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption",
  "a",
  "img", "figure", "figcaption",
  "iframe",
  "div", "span", "section",
];

export const ALLOWED_ATTRIBUTES: Record<string, string[]> = {
  a: ["href", "name", "target", "rel", "title", "class"],
  img: ["src", "srcset", "alt", "title", "width", "height", "loading", "class"],
  iframe: ["src", "width", "height", "frameborder", "allow", "allowfullscreen", "title", "class"],
  table: ["class"],
  th: ["colspan", "rowspan", "scope", "class"],
  td: ["colspan", "rowspan", "class"],
  "*": ["class", "id", "dir", "lang"],
};

export const ALLOWED_IFRAME_HOSTNAMES = [
  "www.youtube.com",
  "youtube.com",
  "www.youtube-nocookie.com",
  "player.vimeo.com",
  "vimeo.com",
];

/**
 * Sanitises admin-authored and user-submitted HTML to prevent stored XSS attacks.
 * - Enforces strict allow-list of tags and attributes
 * - Strips <script>, inline event handlers (onload, onerror, etc.), javascript: URIs
 * - Restricts iframes exclusively to verified media platforms (YouTube, Vimeo)
 * - Forces rel="noopener noreferrer" and target="_blank" on external hyperlinks
 */
export function sanitizeBlogHtml(dirtyHtml: string | null | undefined): string {
  if (!dirtyHtml || typeof dirtyHtml !== "string") {
    return "";
  }

  return sanitizeHtml(dirtyHtml, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: ALLOWED_ATTRIBUTES,
    allowedIframeHostnames: ALLOWED_IFRAME_HOSTNAMES,
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: {
      img: ["http", "https", "data"],
    },
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href || "";
        const isExternal = href.startsWith("http://") || href.startsWith("https://");
        return {
          tagName: "a",
          attribs: {
            ...attribs,
            ...(isExternal
              ? {
                  target: attribs.target || "_blank",
                  rel: "noopener noreferrer",
                }
              : {}),
          },
        };
      },
    },
    disallowedTagsMode: "discard",
  });
}
