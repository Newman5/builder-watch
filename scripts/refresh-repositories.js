import fs from "node:fs/promises";
import { load } from "js-yaml";

const registry = load(
  await fs.readFile("config/repositories.yaml", "utf8")
);

const token = process.env.GITHUB_TOKEN;

if (!token) {
  throw new Error("GITHUB_TOKEN is required.");
}

const repositories = registry.repositories;

if (!Array.isArray(repositories) || !repositories.length) {
  throw new Error("Repository registry is empty or invalid.");
}

const results = [];
const unavailable = [];

for (const [index, repo] of repositories.entries()) {
  console.log(`[${index + 1}/${repositories.length}] ${repo}`);

  const response = await fetch(
    `https://api.github.com/repos/${repo}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json"
      },
      signal: AbortSignal.timeout(30000)
    }
  );

    if (response.status === 404) {
        console.warn(`Skipping unavailable repository: ${repo}`);
        unavailable.push(repo);
        continue;
    }

    if (!response.ok) {
      throw new Error(`${repo}: GitHub API ${response.status}`);
    }

  const data = await response.json();

  results.push({
    fullName: data.full_name,
    name: data.name,
    owner: {
      login: data.owner.login
    },
    description: data.description,
    createdAt: data.created_at,
    pushedAt: data.pushed_at,
    language: data.language,
    url: data.html_url
  });
}

const output = "src/_data/hackathon.json";

await fs.writeFile(
  `${output}.tmp`,
  JSON.stringify(results, null, 2)
);

await fs.rename(`${output}.tmp`, output);

await fs.writeFile(
  "src/_data/refresh.json",
  JSON.stringify({
    updatedAt: new Date().toISOString(),
    repositoryCount: results.length,
    unavailableCount: unavailable.length,
    unavailableRepositories: unavailable
  }, null, 2)
);

console.log(`Refreshed ${results.length} repositories.`);
console.log(`Unavailable repositories: ${unavailable.length}`);