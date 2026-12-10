// How the page will look in Google, built with the same function the public site uses (buildSerpPreview),
// so the title, the description and the address shown here are what the page really sends.
import React, { useEffect, useState } from "react";
import { Box } from "@adminjs/design-system";
import { ApiClient, flat } from "adminjs";
import { buildSerpPreview } from "../../common/utils/seo-preview.util.js";

const SOURCE_TEXT = {
    title: { written: "مكتوب يدويًا", generated: "متركّب تلقائيًا من اسم الصفحة وقالب الموقع" },
    description: {
        written: "مكتوب يدويًا",
        page: "مأخوذ من محتوى الصفحة",
        site: "الوصف الافتراضي للموقع",
        none: "مفيش وصف، اكتب وصف عشان يظهر في جوجل",
    },
};
const COUNT_COLOR = { empty: "#6b7280", short: "#b45309", good: "#15803d", long: "#b91c1c" };

// The site settings (company name, default SEO) are read once per page load from the dashboard API.
let settingsRequest = null;
const loadSiteSettings = () => {
    if (!settingsRequest) {
        settingsRequest = new ApiClient()
            .resourceAction({ resourceId: "Settings", actionName: "list" })
            .then((response) => flat.unflatten(response.data?.records?.[0]?.params || {}))
            .catch(() => {
                settingsRequest = null; // try again next time
                return {};
            });
    }
    return settingsRequest;
};

const Row = ({ label, color, children }) => (
    <div style={{ fontSize: 12, color: color || "#6b7280", marginTop: 4 }}>
        {label}: {children}
    </div>
);

const SerpPreview = ({ resourceId, record }) => {
    const [site, setSite] = useState(null);
    useEffect(() => {
        let alive = true;
        loadSiteSettings().then((value) => alive && setSite(value));
        return () => { alive = false; };
    }, []);

    const values = flat.unflatten(record.params || {});
    const seo = values.seo || {};
    const preview = buildSerpPreview({ resourceId, values, seo, site: site || {}, baseUrl: window.location.origin });

    return (
        <Box dir="rtl" data-testid="serp-preview" style={{ background: "#fff", border: "1px solid #dfe1e5", borderRadius: 8, padding: 16, marginBottom: 20 }}>
            <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 8 }}>معاينة نتيجة جوجل</div>
            <div style={{ fontFamily: "Arial, sans-serif" }}>
                <div data-testid="serp-url" style={{ fontSize: 13, color: "#4d5156", direction: "ltr", textAlign: "right" }}>{preview.breadcrumb}</div>
                <div data-testid="serp-title" style={{ fontSize: 20, color: "#1a0dab", lineHeight: 1.3, margin: "2px 0" }}>{preview.title}</div>
                <div data-testid="serp-description" style={{ fontSize: 14, color: "#4d5156", lineHeight: 1.5 }}>
                    {preview.description || "—"}
                </div>
            </div>
            <Row label="العنوان" color={COUNT_COLOR[preview.title_.status]}>
                {preview.title_.length} حرف ({SOURCE_TEXT.title[preview.titleSource]})
            </Row>
            <Row label="الوصف" color={COUNT_COLOR[preview.description_.status]}>
                {preview.description_.length} حرف ({SOURCE_TEXT.description[preview.descriptionSource]})
            </Row>
            {preview.isNoindex ? (
                <div data-testid="serp-noindex" style={{ marginTop: 8, color: "#b91c1c", fontSize: 13 }}>
                    الصفحة دي هتتخفى من جوجل (منع الفهرسة مفعّل).
                </div>
            ) : null}
        </Box>
    );
};

export default SerpPreview;
