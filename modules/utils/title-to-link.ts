export const titleToLink = (title: string) => {
  return title
    .toLowerCase()
    .replace(/ /g, "-")
    .replace(/[^\w-]+/g, "");
};

// Webdesigner para WordPress -> webdesigner-para-wordpress
