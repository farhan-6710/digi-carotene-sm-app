// The fonts of the PDF know Latin letters, the usual signs, € and ₹. Everything else, such as emoji, would print as a box.
// NFKC turns the "bold" letters of Instagram captions into normal ones
export const toPdfText = (text) =>
  (text ?? "")
    .normalize("NFKC")
    .replace(/[^\u0020-\u007E\u00A1-\u017F\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u20AC\u20B9]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
