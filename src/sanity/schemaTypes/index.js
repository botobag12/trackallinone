
import { blockContentType } from "./blockContentType";
import { categoryType } from "./categoryType";
import { postType } from "./postType";
import { authorType } from "./authorType";
import { courierProfileType } from "./courierProfileType";
import { courierGuideType } from "./courierGuideType";
import { countryGuideType } from "./countryGuideType";

export const schema = {
  types: [
    blockContentType,
    categoryType,
    postType,
    authorType,
    courierProfileType,
    courierGuideType,
    countryGuideType,
  ],
};
