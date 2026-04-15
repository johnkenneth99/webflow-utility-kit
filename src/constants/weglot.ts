// https://developers.weglot.com/api/reference#wordtype
export const WORD_TYPE = {
  /** None of the elements below (deprecated)*/
  OTHER: 0,
  /** General text (used most of the time) */
  TEXT: 1,
  /** The value of an input tag's `value` attribute */
  VALUE: 2,
  /** The value of an input tag's `placeholder` attribute */
  PLACEHOLDER: 3,
  /** The value of a meta tag's `content` attribute */
  META_CONTENT: 4,
  /** The src link to a page used in an iframe */
  IFRAME_SRC: 5,
  /** The src value of an img tag */
  IMG_SRC: 6,
  /** The alt value of an img tag */
  IMG_ALT: 7,
  /** A URL pointing to a PDF document */
  PDF_HREF: 8,
  /** Text from title tag */
  PAGE_TITLE: 9,
  /** External links when dashboard option is enabled */
  EXTERNAL_LINK: 10,
} as const;
