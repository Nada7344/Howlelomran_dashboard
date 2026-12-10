// Text box for a SEO field with a live character counter.
// Used for the SEO title and description (and the sharing title and description).
// `property.custom` (set in helpers.js) decides the limits and the box type: { kind: "title" | "description", multiline }.
import React from "react";
import { Box, FormGroup, FormMessage, Input, Label, TextArea } from "@adminjs/design-system";
import { useTranslation } from "adminjs";
import { measureSeoText } from "../../common/utils/seo-preview.util.js";

const STATUS_TEXT = {
    empty: "فاضي، الموقع هيكتب قيمة تلقائية",
    short: "قصير، يفضل تزوده",
    good: "طول مناسب",
    long: "طويل، جوجل هيقص باقي النص",
};
const STATUS_COLOR = { empty: "#6b7280", short: "#b45309", good: "#15803d", long: "#b91c1c" };

const SeoTextField = ({ property, record, onChange }) => {
    const { translateProperty } = useTranslation();
    const kind = property.custom?.kind === "description" ? "description" : "title";
    const value = record.params?.[property.path] ?? "";
    const error = record.errors?.[property.path];
    const { length, status, min, max } = measureSeoText(kind, value);
    const Field = property.custom?.multiline ? TextArea : Input;

    return (
        <FormGroup error={Boolean(error)}>
            <Label htmlFor={property.path}>{translateProperty(property.label, property.resourceId)}</Label>
            <Field
                id={property.path}
                name={property.path}
                dir="rtl"
                width={1}
                rows={property.custom?.multiline ? 3 : undefined}
                value={value}
                onChange={(event) => onChange(property.path, event.target.value)}
                disabled={property.isDisabled}
            />
            <Box dir="rtl" data-testid={`counter-${property.path}`} style={{ marginTop: 6, fontSize: 12, color: STATUS_COLOR[status] }}>
                <span data-status={status}>{length} / {max} حرف</span>
                <span> · {STATUS_TEXT[status]}{status === "short" || status === "good" ? ` (من ${min} لـ ${max})` : ""}</span>
            </Box>
            {error ? <FormMessage>{error.message}</FormMessage> : null}
        </FormGroup>
    );
};

export default SeoTextField;
