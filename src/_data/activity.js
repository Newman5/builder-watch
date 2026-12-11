import fs from "node:fs";
import { load } from "js-yaml";

export default async function () {
  const projects = load(
    fs.readFileSync(
      new URL("./projects.yaml", import.meta.url),
      "utf8"
    )
  );

  const commits = [];

  for (const project of projects) {
    const url =
      `https://api.github.com/repos/${project.repo}/commits?per_page=10`;

    console.log(`Fetching commits: ${project.repo}`);

      try {
          const response = await fetch(url, {
              headers: {
                  Accept: "application/vnd.github+json",
                  "User-Agent": "builder-watch",
                  ...(process.env.GITHUB_TOKEN
                      ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
                      : {})
              }
          });

      if (!response.ok) {
        throw new Error(`GitHub API: ${response.status}`);
      }

      const data = await response.json();

      for (const item of data) {
        commits.push({
            project: project.name,
            repo: project.repo,
            message: item.commit.message.split("\n")[0],
            author: item.commit.author.name,
            username: item.author?.login,
            avatar: item.author?.avatar_url,
            profile: item.author?.html_url,
            date: item.commit.committer.date,
            url: item.html_url
        });
        }
    } catch (error) {
      console.warn(`${project.repo}: ${error.message}`);
    }
  }

  return commits.sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );
}