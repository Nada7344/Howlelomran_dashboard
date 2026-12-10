// Normalises a site path so that "/Ar/Works/", "/ar/works" and "/ar/works/" are the same thing.
// Used for redirect rules, so both the stored rule and the incoming request go through the same rule.
export const normalizePath = (value) => {
    let path = String(value ?? "").trim().toLowerCase();
    if (path.length > 1) {
        path = path.replace(/\/+$/, "") || "/";
    }
    return path;
};
