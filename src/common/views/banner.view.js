// Banner views shared by every page that can show banners (home, works, services, custom pages).
// Nothing here touches the database.
import { isExternal } from "./section.view.js";
import { bilingual } from "../utils/bilingual.util.js";
import { IMAGE_WIDTHS, mediaAltBi, mediaUrl } from "../utils/media.util.js";

const toBannerView = (banner) => ({
    title: banner.title || "",
    titleBi: bilingual(banner.title, banner.titleEn),
    // The link's accessible name: the banner title, or the image's alt text when there is no title.
    labelBi: banner.title || banner.titleEn ? bilingual(banner.title, banner.titleEn) : mediaAltBi(banner.image),
    subtitle: banner.subtitle || "",
    subtitleBi: bilingual(banner.subtitle, banner.subtitleEn),
    image: mediaUrl(banner.image, IMAGE_WIDTHS.banner),
    altBi: mediaAltBi(banner.image, bilingual(banner.title, banner.titleEn)),
    link: banner.link || "",
    external: isExternal(banner.link),
});

// Returns the block the banners partial reads, or null when no banner has a usable image.
// `id` is the id of the <section> the banners are drawn in.
export const buildBannersBlock = (banners = [], id = "banners") => {
    const views = banners.map(toBannerView).filter((banner) => banner.image);
    return views.length ? { type: "banners", id, banners: views } : null;
};
