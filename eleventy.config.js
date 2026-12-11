import { load } from "js-yaml";

export default function (eleventyConfig) {
  eleventyConfig.addDataExtension("yaml", contents =>
    load(contents)
  );

  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addFilter("projectCommits", (activity, repo) =>
  activity.filter(commit => commit.repo === repo)
);

eleventyConfig.addFilter("activityStatus", commits => {
  if (!commits.length) return "unknown";

  const hours =
    (Date.now() - new Date(commits[0].date)) / 3600000;

  if (hours < 24) return "fresh";
  if (hours < 168) return "recent";
  return "older";
});

eleventyConfig.addFilter("relativeTime", date => {
  if (!date) return "No activity available";

  const hours = Math.max(0, Math.floor(
    (Date.now() - new Date(date)) / 3600000
  ));

  if (hours < 1) return "Less than an hour ago";
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
});

  return {
    dir: {
      input: "src",
      output: "_site"
    }
  };
}