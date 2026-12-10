// The edit form saves with findOneAndUpdate, which does not run the page model's document validation
// (page.model.js), so the "custom pages cannot have hero/services sections" rule is checked here as well.
// The model rule still covers pages created or saved in code (seed, scripts).
import { ValidationError } from "adminjs";
import { unsupportedSectionsMessage } from "../../common/enums/index.js";
import { findUnsupportedSectionTypes } from "../../DB/models/page.model.js";

// Section types listed in a flat form payload: { "sections.0.type": "about", ... }.
export const sectionTypesFromPayload = (payload = {}) => {
    if (Array.isArray(payload.sections)) return payload.sections.map((section) => section?.type);
    return Object.entries(payload)
        .filter(([key]) => /^sections\.\d+\.type$/.test(key))
        .map(([, value]) => value);
};

// AdminJS `before` hook for the page "new" and "edit" actions.
export const validateSectionTypes = async (request, context) => {
    if (request.method?.toLowerCase() !== "post") return request;
    const payload = request.payload ?? {};
    // The page type is not editable after creation, so when the form does not send it the saved record decides.
    const pageType = payload.pageType ?? context?.record?.params?.pageType;
    const unsupported = findUnsupportedSectionTypes(pageType, sectionTypesFromPayload(payload).map((type) => ({ type })));
    if (unsupported.length) {
        throw new ValidationError(
            { sections: { message: unsupportedSectionsMessage(unsupported) } },
            { message: "في أخطاء في أقسام الصفحة" },
        );
    }
    return request;
};
