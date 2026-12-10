import { PageModel, ProjectModel, ServiceModel } from "../../DB/index.js";
import { PublishStatusEnum } from "../../common/enums/index.js";

const indexableFilter = { status: PublishStatusEnum.Published, "seo.noindex": { $ne: true } };
const indexableFields = { slug: 1, updatedAt: 1 };

export const findSitemapDocuments = () => Promise.all([
  PageModel.find(indexableFilter, { ...indexableFields, pageType: 1 }).lean().exec(),
  ServiceModel.find(indexableFilter, indexableFields).lean().exec(),
  ProjectModel.find(indexableFilter, indexableFields).lean().exec(),
]);
