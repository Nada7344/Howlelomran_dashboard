import {
  BannerPlacementEnum, PageTypeEnum, PublishStatusEnum,
} from "../../common/enums/index.js";
import {
  BannerModel, PageModel, ProjectCategoryModel, ProjectModel, ServiceModel, SettingsModel,
  find, findOne,
} from "../../DB/index.js";

const projectPopulate = [
  { path: "category", select: "name nameEn slug" },
  { path: "images", select: "secureUrl alt altEn" },
];

export const findHomeDocuments = async () => Promise.all([
  findOne({ model: SettingsModel, filter: { key: "main" } }),
  findOne({ model: PageModel, filter: { pageType: PageTypeEnum.Home, status: PublishStatusEnum.Published }, populate: { path: "sections.image", select: "secureUrl alt altEn" } }),
  find({ model: BannerModel, filter: { placement: BannerPlacementEnum.Home, status: PublishStatusEnum.Published }, sort: { order: 1, _id: 1 }, populate: { path: "image", select: "secureUrl alt altEn" } }),
  find({ model: ServiceModel, filter: { status: PublishStatusEnum.Published }, sort: { order: 1, _id: 1 }, populate: { path: "images", select: "secureUrl alt altEn" } }),
]);

export const findSiteSettings = () => findOne({ model: SettingsModel, filter: { key: "main" } });

// Published banners for one placement (home, works, services or custom pages), in display order.
export const findPublishedBanners = (placement) => find({
  model: BannerModel,
  filter: { placement, status: PublishStatusEnum.Published },
  sort: { order: 1, _id: 1 },
  populate: { path: "image", select: "secureUrl alt altEn" },
});

// Published custom pages that are switched on for the top navigation.
export const findMenuPages = () => find({
  model: PageModel,
  // `$ne: false` (not `true`): pages saved before the field existed have no value, and those count as shown.
  filter: { pageType: PageTypeEnum.Custom, status: PublishStatusEnum.Published, showInMenu: { $ne: false } },
  sort: { order: 1, _id: 1 },
  select: "slug title titleEn",
});

export const findPublishedCustomPage = (slug) => findOne({
  model: PageModel, filter: { slug, pageType: PageTypeEnum.Custom, status: PublishStatusEnum.Published },
  populate: { path: "sections.image", select: "secureUrl alt altEn" },
});

export const findPublishedService = (slug) => findOne({
  model: ServiceModel, filter: { slug, status: PublishStatusEnum.Published },
  populate: { path: "images", select: "secureUrl alt altEn" },
});

export const findWorksDocuments = async () => Promise.all([
  find({ model: ProjectCategoryModel, filter: { isActive: true }, sort: { order: 1, _id: 1 } }),
  find({ model: ProjectModel, filter: { status: PublishStatusEnum.Published }, sort: { order: 1, _id: 1 }, populate: projectPopulate }),
]);

export const findPublishedProject = (slug) => findOne({
  model: ProjectModel, filter: { slug, status: PublishStatusEnum.Published }, populate: projectPopulate,
});
