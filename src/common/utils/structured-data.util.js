// schema.org structured data (JSON-LD) for the public pages. Pure functions, like seo.util.js.
import { toAbsoluteUrl, truncateText } from "./seo.util.js";

const CONTEXT = "https://schema.org";

// One shared @id for the company, so the other entities can point at it.
export const organizationId = (baseUrl) => toAbsoluteUrl("/#organization", baseUrl);

export const organizationSchema = ({ baseUrl, contact = {}, siteName = "", socialLinks = [] }) => ({
    "@context": CONTEXT,
    "@type": "GeneralContractor",
    "@id": organizationId(baseUrl),
    name: siteName,
    url: toAbsoluteUrl("/", baseUrl),
    logo: toAbsoluteUrl("/images/logo.jpeg", baseUrl),
    ...(contact.primaryPhone ? { telephone: contact.primaryPhone.display } : {}),
    ...(contact.email ? { email: contact.email } : {}),
    ...(contact.address ? { address: { "@type": "PostalAddress", streetAddress: contact.address } } : {}),
    ...(socialLinks.length ? { sameAs: socialLinks } : {}),
});

// trail: [{ name, path }] from the home page to the current page.
export const breadcrumbSchema = ({ baseUrl, trail = [] }) => ({
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: toAbsoluteUrl(item.path, baseUrl),
    })),
});

const imageUrls = (gallery = []) => gallery.map((image) => image.url).filter(Boolean);

export const serviceSchema = ({ baseUrl, service }) => ({
    "@context": CONTEXT,
    "@type": "Service",
    name: service.title,
    description: truncateText(service.description.join(" "), 300),
    url: toAbsoluteUrl(service.url, baseUrl),
    provider: { "@id": organizationId(baseUrl) },
    ...(imageUrls(service.gallery).length ? { image: imageUrls(service.gallery) } : {}),
});

export const projectSchema = ({ baseUrl, project }) => ({
    "@context": CONTEXT,
    "@type": "CreativeWork",
    name: project.title,
    description: truncateText(project.description.join(" "), 300),
    url: toAbsoluteUrl(project.url, baseUrl),
    creator: { "@id": organizationId(baseUrl) },
    ...(project.location ? { locationCreated: { "@type": "Place", name: project.location } } : {}),
    ...(imageUrls(project.gallery).length ? { image: imageUrls(project.gallery) } : {}),
});
