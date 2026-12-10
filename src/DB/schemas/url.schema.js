// Links typed by the admin end up in href and in the HTML head, so only safe forms are allowed.
// javascript: and data: URLs are rejected. Empty means "not set".
const SAFE_URL = /^(https?:\/\/|\/(?!\/)|mailto:|tel:|#)/i;

export const safeUrlValidator = {
    validator: (value) => !value || SAFE_URL.test(value),
    message: "الرابط لازم يبدأ بـ http:// أو https:// أو / أو mailto: أو tel: أو #",
};

// Absolute http(s) only (canonical and og:image must be absolute for search engines and social previews).
const ABSOLUTE_HTTP = /^https?:\/\//i;

export const absoluteUrlValidator = {
    validator: (value) => !value || ABSOLUTE_HTTP.test(value),
    message: "الرابط لازم يكون كامل ويبدأ بـ http:// أو https://",
};

export const gtmIdValidator = {
    validator: (value) => !value || /^GTM-[A-Z0-9]+$/.test(value),
    message: "معرّف Google Tag Manager لازم يكون بالشكل GTM-XXXXXXX",
};

export const gaIdValidator = {
    validator: (value) => !value || /^G-[A-Z0-9]+$/.test(value),
    message: "معرّف Google Analytics لازم يكون بالشكل G-XXXXXXXXXX",
};

// A string field for a URL. Use safeUrl() for links, absoluteUrl() for canonical and social image URLs.
export const safeUrl = ({ maxlength = 500 } = {}) => ({
    type: String,
    trim: true,
    maxlength,
    default: "",
    validate: safeUrlValidator,
});

export const absoluteUrl = ({ maxlength = 500 } = {}) => ({
    type: String,
    trim: true,
    maxlength,
    default: "",
    validate: absoluteUrlValidator,
});
