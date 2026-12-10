export const PageTypeEnum = Object.freeze({ Home: "home", Custom: "custom" });
export const SectionTypeEnum = Object.freeze({
    Hero: "hero", About: "about", Services: "services", Why: "why", Article: "article", Contact: "contact", Custom: "custom",
});
// Sections a custom page (/p/:slug) can show. The hero and the services grid belong to the home page layout.
// One list for the public page view, the dashboard preview and the page validation.
export const CUSTOM_PAGE_SECTION_TYPES = Object.freeze([
    SectionTypeEnum.About, SectionTypeEnum.Article, SectionTypeEnum.Why, SectionTypeEnum.Contact, SectionTypeEnum.Custom,
]);
export const SectionButtonVariantEnum = Object.freeze({
    Primary: "primary", Secondary: "secondary", Whatsapp: "whatsapp", Call: "call",
});
export const PublishStatusEnum = Object.freeze({
    Draft: "draft", Published: "published", Unpublished: "unpublished",
});
