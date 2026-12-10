// The whole "SEO" group of a record: the Google preview on top, then the SEO fields.
// The fields are drawn by AdminJS itself (so the counters and the image picker set in helpers.js are used).
import React from "react";
import { BasePropertyComponent } from "adminjs";
import { Box, FormGroup, Label } from "@adminjs/design-system";
import { useTranslation } from "adminjs";
import SerpPreview from "./serp-preview.jsx";

// Only these have a page address on the public site, so only they get a preview.
const PREVIEW_RESOURCES = new Set(["Page", "Service", "Project"]);

const SeoSection = (props) => {
    const { property, resource, record } = props;
    const { translateProperty } = useTranslation();

    return (
        <FormGroup>
            <Label>{translateProperty(property.label, property.resourceId)}</Label>
            {PREVIEW_RESOURCES.has(resource.id) ? <SerpPreview resourceId={resource.id} record={record} /> : null}
            <Box>
                {property.subProperties
                    .filter((subProperty) => !subProperty.isId)
                    .map((subProperty) => {
                        const name = subProperty.name.split(".").slice(-1)[0];
                        return (
                            <BasePropertyComponent
                                key={name}
                                {...props}
                                where="edit"
                                property={{ ...subProperty, path: `${property.path}.${name}` }}
                            />
                        );
                    })}
            </Box>
        </FormGroup>
    );
};

export default SeoSection;
