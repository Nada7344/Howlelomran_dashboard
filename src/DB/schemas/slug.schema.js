// Stable Arabic-aware URL slugs. Explicit admin slugs are normalized and preserved.
const ARABIC_MAP = Object.freeze({
    "ا":"a","أ":"a","إ":"i","آ":"a","ء":"","ؤ":"w","ئ":"y","ى":"a","ة":"a",
    "ب":"b","ت":"t","ث":"th","ج":"j","ح":"h","خ":"kh","د":"d","ذ":"dh",
    "ر":"r","ز":"z","س":"s","ش":"sh","ص":"s","ض":"d","ط":"t","ظ":"z",
    "ع":"a","غ":"gh","ف":"f","ق":"q","ك":"k","ل":"l","م":"m","ن":"n",
    "ه":"h","و":"w","ي":"y","پ":"p","چ":"ch","گ":"g","ڤ":"v"
});

export const transliterateArabic = (value = "") => [...String(value)]
    .map((char) => ARABIC_MAP[char] ?? char)
    .join("");

export const slugifyText = (value = "") => transliterateArabic(value)
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 110)
    .replace(/-+$/g, "");

export const buildSlug = (candidates = []) => {
    for (const candidate of candidates) {
        const slug = slugifyText(candidate);
        if (slug) return slug;
    }
    return "page";
};

export const slugDefinition = () => ({
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    maxlength: 120,
    match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "الرابط يجب أن يحتوي على حروف إنجليزية صغيرة وأرقام وشرطات فقط"],
});

export const fillUniqueSlug = async (doc, candidate) => {
    const supplied = String(doc.slug ?? "").trim();
    const base = slugifyText(supplied) || buildSlug([candidate]);
    let slug = base || "page";
    let suffix = 2;
    while (await doc.constructor.exists({ slug, _id: { $ne: doc._id } })) {
        slug = `${base}-${suffix++}`;
    }
    doc.slug = slug.slice(0, 120);
};