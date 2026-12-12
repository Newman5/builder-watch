const cards = document.querySelectorAll(".project");
const search = document.querySelector("#project-search");
const count = document.querySelector("#result-count");
const commitCache = new Map();

let feedbackTimer;

function relativeTime(date) {
  const hours = Math.max(
    0,
    Math.floor((Date.now() - new Date(date)) / 3600000)
  );

  if (!Number.isFinite(hours)) return "Unknown";
  if (hours < 1) return "Less than an hour ago";
  if (hours < 24) return `${hours}h ago`;

  return `${Math.floor(hours / 24)}d ago`;
}

function updateActivity(card, date) {
  card.classList.remove("fresh", "recent");

  const hours = (Date.now() - new Date(date)) / 3600000;

  if (hours < 24) {
    card.classList.add("fresh");
  } else if (hours < 168) {
    card.classList.add("recent");
  }
}

function showFeedback(message) {
  const feedback = document.querySelector("#watch-feedback");

  feedback.textContent = message;
  clearTimeout(feedbackTimer);

  feedbackTimer = setTimeout(() => {
    feedback.textContent = "";
  }, 3000);
}

function filterProjects() {
  const query = search.value.toLowerCase().trim();
  const following = new Set(Watchlist.get());

  let visible = 0;

  cards.forEach(card => {
    const matches =
      following.has(card.dataset.repo) &&
      card.textContent.toLowerCase().includes(query);

    card.hidden = !matches;

    if (matches) visible++;
  });

  count.textContent =
    `Showing ${visible} of ${following.size} followed projects`;

  document.querySelector("#empty-watchlist").hidden =
    following.size !== 0;
}

async function loadCommits(card) {
  const repo = card.dataset.repo;
  const container = card.querySelector(".commit-list");

  if (card.dataset.loading === "true") return;

  card.dataset.loading = "true";

  try {
    let commits = commitCache.get(repo);

    if (!commits) {
      container.textContent = "Loading recent commits...";

      const path = repo.split("/")
        .map(encodeURIComponent)
        .join("/");

      const response = await fetch(
        `https://api.github.com/repos/${path}/commits?per_page=5`,
        {
          headers: {
            Accept: "application/vnd.github+json"
          }
        }
      );

      if (response.status === 409) {
        commits = [];
      } else {
        if (!response.ok) {
          throw new Error(`GitHub API: ${response.status}`);
        }

        commits = await response.json();
      }

      commitCache.set(repo, commits);
    }

    container.replaceChildren();

    if (!commits.length) {
      container.textContent = "No commits available.";
      return;
    }

    const list = document.createElement("ul");

    commits.forEach(item => {
      const li = document.createElement("li");
      const link = document.createElement("a");
      const date = document.createElement("small");

      link.href = item.html_url;
      link.textContent = item.commit.message.split("\n")[0];

      date.textContent =
        `${item.commit.author?.name || "Unknown"} · ` +
        relativeTime(item.commit.committer.date);

      li.append(link, date);
      list.append(li);
    });

    container.append(list);

    const latest = commits[0].commit.committer.date;

    card.querySelector(".status").textContent =
      `Latest commit: ${relativeTime(latest)}`;

    updateActivity(card, latest);

  } catch (error) {
    container.textContent =
      "Unable to load commits. GitHub may be unavailable " +
      "or its API limit reached. Close and reopen to retry.";

    console.warn(repo, error);
  } finally {
    card.dataset.loading = "false";
  }
}

cards.forEach(card => {
  const repo = card.dataset.repo;
  const pushed = card.dataset.pushed;

  card.querySelector(".status").textContent =
    `Last known push: ${relativeTime(pushed)}`;

  updateActivity(card, pushed);

  card.addEventListener("toggle", () => {
    if (card.open && !card.hidden) {
      loadCommits(card);
    }
  });

  card.querySelector(".follow-button")
    .addEventListener("click", () => {
      if (Watchlist.has(repo)) {
        Watchlist.toggle(repo);
      }

      card.open = false;
      filterProjects();
      showFeedback(`Unfollowed ${repo}`);
    });
});

search.addEventListener("input", filterProjects);

window.addEventListener("pageshow", filterProjects);
window.addEventListener("storage", filterProjects);

filterProjects();