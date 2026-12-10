// A section title can mark one part as the accent with *asterisks*, for example "نبني *المستقبل* بواسطة...".
// The marked part gets the accent colour. A title without markers comes back as plain text in `before`.
const ACCENT_PATTERN = /^(.*?)\*([^*]+)\*(.*)$/s;

export const splitAccent = (value = "") => {
    const text = String(value ?? "").trim();
    const match = text.match(ACCENT_PATTERN);

    if (!match) return { before: text, accent: "", after: "" };

    return {
        before: match[1].trim(),
        accent: match[2].trim(),
        after: match[3].trim(),
    };
};

// Body text: paragraphs are separated by a blank line (the convention used by the seed data).
export const splitParagraphs = (value = "") =>
    String(value ?? "")
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);
