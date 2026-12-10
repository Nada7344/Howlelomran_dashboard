// Picks the sharing image (Open Graph, 1200x630) from the image library instead of pasting a link by hand.
// The saved value stays a plain Cloudinary URL (the same field as before), cropped to 1200x630 as a JPEG.
// A link can still be typed or pasted, for an image that is not in the library.
import React, { useCallback, useEffect, useState } from "react";
import { Box, Button, FormGroup, FormMessage, Input, Label, Loader, Text } from "@adminjs/design-system";
import { ApiClient, useTranslation } from "adminjs";
import { buildOgImageUrl, buildThumbnailUrl } from "../../common/utils/og-image.util.js";

const PER_PAGE = 18;

// Cloudinary cloud name for building links; set in admin.setup.js (it is public information).
const cloudName = () => window.AdminJS?.env?.CLOUDINARY_CLOUD_NAME || "";

// A saved sharing image is a Cloudinary link; the thumbnail is the same image, smaller.
const thumbnailOf = (url) => (typeof url === "string" ? url.replace(/\/image\/upload\/[^/]*c_fill[^/]*\//, "/image/upload/c_fill,w_240,h_126,f_auto,q_auto/") : "");

const Library = ({ onPick, onClose }) => {
    const [items, setItems] = useState([]);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);

    const load = useCallback(async (pageToLoad) => {
        setLoading(true);
        try {
            const response = await new ApiClient().resourceAction({
                resourceId: "Media",
                actionName: "list",
                params: { page: pageToLoad, perPage: PER_PAGE, direction: "desc", sortBy: "createdAt" },
            });
            const records = (response.data?.records || []).filter((record) => record.params?.publicId);
            setItems((current) => (pageToLoad === 1 ? records : [...current, ...records]));
            setTotal(response.data?.meta?.total ?? 0);
            setFailed(false);
        } catch {
            setFailed(true);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(1); }, [load]);

    return (
        <div role="dialog" aria-label="مكتبة الصور" dir="rtl" data-testid="og-library"
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.5)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
            onClick={onClose}>
            <div style={{ background: "#fff", borderRadius: 8, width: "min(900px, 100%)", maxHeight: "90vh", overflow: "auto", padding: 20 }} onClick={(event) => event.stopPropagation()}>
                <Box flex justifyContent="space-between" alignItems="center" mb="lg">
                    <Text fontWeight="bold">اختار صورة المشاركة من مكتبة الصور</Text>
                    <Button type="button" variant="text" onClick={onClose}>إغلاق</Button>
                </Box>
                {failed ? <FormMessage>مقدرناش نحمّل الصور، جرّب تاني.</FormMessage> : null}
                {!loading && !failed && items.length === 0 ? <Text>مفيش صور في المكتبة لسه. ارفع صورة من "مكتبة الصور" الأول.</Text> : null}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12 }}>
                    {items.map((record) => (
                        <button key={record.id} type="button" data-testid="og-library-item" onClick={() => onPick(record)}
                            style={{ border: "1px solid #dfe1e5", borderRadius: 6, padding: 0, background: "#fff", cursor: "pointer", overflow: "hidden", textAlign: "right" }}>
                            <img alt={record.params.alt || ""} loading="lazy" style={{ width: "100%", height: 100, objectFit: "cover", display: "block" }}
                                src={buildThumbnailUrl({ cloudName: cloudName(), publicId: record.params.publicId })} />
                            <div style={{ padding: "6px 8px", fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {record.params.title || record.params.alt || record.params.filename}
                            </div>
                        </button>
                    ))}
                </div>
                {loading ? <Box mt="lg" flex justifyContent="center"><Loader /></Box> : null}
                {!loading && items.length < total ? (
                    <Box mt="lg" flex justifyContent="center">
                        <Button type="button" onClick={() => { setPage(page + 1); load(page + 1); }}>تحميل المزيد</Button>
                    </Box>
                ) : null}
            </div>
        </div>
    );
};

const OgImagePicker = ({ property, record, onChange }) => {
    const { translateProperty } = useTranslation();
    const [open, setOpen] = useState(false);
    const value = record.params?.[property.path] ?? "";
    const error = record.errors?.[property.path];

    const pick = (media) => {
        onChange(property.path, buildOgImageUrl({ cloudName: cloudName(), publicId: media.params.publicId }));
        setOpen(false);
    };

    return (
        <FormGroup error={Boolean(error)}>
            <Label htmlFor={property.path}>{translateProperty(property.label, property.resourceId)}</Label>
            <Box dir="rtl" data-testid={`og-picker-${property.path}`}>
                {value ? (
                    <img alt="صورة المشاركة الحالية" data-testid="og-current" src={thumbnailOf(value) || value}
                        style={{ width: 240, maxWidth: "100%", aspectRatio: "1200 / 630", objectFit: "cover", borderRadius: 6, border: "1px solid #dfe1e5", display: "block", marginBottom: 8 }} />
                ) : (
                    <Text style={{ marginBottom: 8 }}>مفيش صورة مختارة، الموقع هيستخدم صورة الصفحة أو الصورة الافتراضية.</Text>
                )}
                <Box flex style={{ gap: 8, marginBottom: 8 }}>
                    <Button type="button" data-testid="og-choose" onClick={() => setOpen(true)} disabled={property.isDisabled}>اختيار من مكتبة الصور</Button>
                    {value ? <Button type="button" variant="outlined" data-testid="og-clear" onClick={() => onChange(property.path, "")}>إزالة الصورة</Button> : null}
                </Box>
                <Input id={property.path} name={property.path} dir="ltr" width={1} placeholder="أو الصق رابط صورة كامل https://..." value={value}
                    onChange={(event) => onChange(property.path, event.target.value)} disabled={property.isDisabled} />
                <Text style={{ fontSize: 12, marginTop: 4, color: "#6b7280" }}>المقاس المناسب 1200×630. الصورة من المكتبة بتتقص للمقاس ده تلقائيًا.</Text>
            </Box>
            {error ? <FormMessage>{error.message}</FormMessage> : null}
            {open ? <Library onPick={pick} onClose={() => setOpen(false)} /> : null}
        </FormGroup>
    );
};

export default OgImagePicker;
