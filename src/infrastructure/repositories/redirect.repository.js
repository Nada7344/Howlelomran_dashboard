import { RedirectModel } from "../../DB/index.js";
export const findActiveRedirectRules = () => RedirectModel.find(
  { isActive: true }, { from: 1, to: 1, statusCode: 1 },
).lean().exec();
