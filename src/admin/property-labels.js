// Makes AdminJS use the Arabic `label` written in each resource file.
//
// AdminJS 7 ignores a property's `label` option: PropertyDecorator#label() always returns the property path
// ("seo.title"), and the dashboard then looks that path up in the translations. Translations cannot cover
// nested fields, because AdminJS turns the translation keys into a tree ("sections" and "sections.type"
// cannot both exist), so the labels of page sections, items and buttons would show as "Sections Type".
// This returns the `label` option when there is one, and the path otherwise (the default behaviour).
//
// Labels go through lodash startCase before they are shown, so they must not contain dots, colons or
// symbols such as % * ( ). Longer help text belongs in the `description` option instead.
import { PropertyDecorator } from "adminjs";

if (!PropertyDecorator.prototype.__arabicLabels) {
    const originalLabel = PropertyDecorator.prototype.label;
    PropertyDecorator.prototype.label = function label() {
        return this.options?.label || originalLabel.call(this);
    };
    PropertyDecorator.prototype.__arabicLabels = true;
}

// The labels of a resource list, for tests and for finding labels AdminJS would not be able to show.
export const FORBIDDEN_LABEL_CHARACTERS = /[.:%*()\/\\\-_]/;
