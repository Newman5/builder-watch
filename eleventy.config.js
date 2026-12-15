import { load } from "js-yaml";

export default function (eleventyConfig) {
  eleventyConfig.addDataExtension("yaml", contents =>
    load(contents)
  );

  eleventyConfig.addPassthroughCopy("src/assets");

eleventyConfig.addFilter("relativeTime", date => {
  if (!date) return "No activity available";

  const hours = Math.max(0, Math.floor(
    (Date.now() - new Date(date)) / 3600000
  ));

  if (hours < 1) return "Less than an hour ago";
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
});

eleventyConfig.addFilter("formatDate", date => {
  if (!date) return "Unknown";

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC"
  }).format(new Date(date)) + " UTC";
});

  return {
    dir: {
      input: "src",
      output: "_site"
    }
  };
}