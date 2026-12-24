const BUILDERS_KEY = "builder-watch:builders";
const ACTIVITY_KEY = "builder-watch:builder-activity";
const CACHE_TTL = 60 * 60 * 1000;

const list = document.querySelector("#builder-list");
const search = document.querySelector("#builder-search");
const feedback = document.querySelector("#builder-feedback");
const count = document.querySelector("#builder-count");

function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

let builders = readStorage(BUILDERS_KEY, []);
let activity = readStorage(ACTIVITY_KEY, {});

function element(tag, text, className) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (className) el.className = className;
  return el;
}

function activityStatus(events) {
  if (!events?.length) return "⚪ Unknown";

  const hours =
    (Date.now() - Date.parse(events[0].created_at)) / 3600000;

  if (hours < 1) return "🟢 < 1h";
  if (hours < 24) return "🟡 < 24h";

  return "⚪ " + Math.floor(hours / 24) + "d ago";
}

async function getActivity(login) {
  const cached = activity[login];

  if (cached && Date.now() - cached.checkedAt < CACHE_TTL) {
    return cached.events;
  }

  const response = await fetch(
    `https://api.github.com/users/${encodeURIComponent(login)}/events/public?per_page=5`
  );

  if (!response.ok) {
    if (cached) return cached.events;
    throw new Error(`GitHub API: ${response.status}`);
  }

  const events = (await response.json())
    .map(event => ({
      type: event.type,
      created_at: event.created_at,
      repo: event.repo.name
    }))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));

  activity[login] = {
    checkedAt: Date.now(),
    events
  };

  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activity));

  return events;
}

function renderBuilders() {
  list.replaceChildren();

  const query = search.value.toLowerCase();

  const visible = builders
    .filter(builder => builder.login.toLowerCase().includes(query))
    .sort((a, b) => {
  const aTime =
    activity[a.login]?.events[0]?.created_at || "";

  const bTime =
    activity[b.login]?.events[0]?.created_at || "";

  return bTime.localeCompare(aTime)
    || a.login.localeCompare(b.login);
});

  count.textContent =
    `${visible.length} of ${builders.length} builders`;

  for (const builder of visible) {
    const card = element("details", null, "project");
    const summary = element("summary");

    const avatar = element("img", null, "avatar");
    avatar.src = builder.avatar_url;
    avatar.alt = builder.login;
    avatar.width = 48;
    avatar.height = 48;
    avatar.loading = "lazy";

    const name = element("strong", builder.login);

    const status = element(
      "small",
      activityStatus(activity[builder.login]?.events)
    );

    summary.append(avatar, name, status);

    const content = element("div");
    const profile = element("a", "View GitHub profile");
    profile.href = `https://github.com/${builder.login}`;
    profile.target = "_blank";
    profile.rel = "noopener noreferrer";

    const eventsList = element("ul");

    content.append(profile, eventsList);
    card.append(summary, content);
    list.append(card);

    card.addEventListener("toggle", async () => {
      if (!card.open) return;

      eventsList.replaceChildren(
        element("li", "Loading activity...")
      );

      try {
        const events = await getActivity(builder.login);

        status.textContent = activityStatus(events);
        eventsList.replaceChildren();

        if (!events.length) {
          eventsList.append(
            element("li", "No public events returned.")
          );
        }

        for (const event of events) {
          const item = element("li");
          const link = element("a", event.repo);

          link.href = `https://github.com/${event.repo}`;
          link.target = "_blank";
          link.rel = "noopener noreferrer";

          item.append(
            element("small", new Date(event.created_at).toLocaleString()),
            document.createElement("br"),
            document.createTextNode(event.type + " — "),
            link
          );

          eventsList.append(item);
        }
      } catch (error) {
        eventsList.replaceChildren(
          element("li", error.message)
        );
      }
    });
  }
}

document.querySelector("#builder-import")
  .addEventListener("change", async event => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const data = JSON.parse(await file.text());

      if (!Array.isArray(data) || !data.every(builder =>
        typeof builder.login === "string" &&
        /^[a-zA-Z0-9-]+$/.test(builder.login) &&
        typeof builder.avatar_url === "string" &&
        builder.avatar_url.startsWith(
          "https://avatars.githubusercontent.com/"
        )
      )) {
        throw new Error("Invalid builder list.");
      }

      builders = [...new Map(
        data.map(builder => [
          builder.login.toLowerCase(),
          {
            login: builder.login,
            avatar_url: builder.avatar_url
          }
        ])
      ).values()];

      localStorage.setItem(
        BUILDERS_KEY,
        JSON.stringify(builders)
      );

      feedback.textContent = "Builder list imported.";
      renderBuilders();

    } catch (error) {
      feedback.textContent = error.message;
    }

    event.target.value = "";
  });

search.addEventListener("input", renderBuilders);

renderBuilders();

// Github username search and import
const USERNAME_KEY = "builder-watch:github-username";

const usernameInput = document.querySelector("#github-username");
const importButton = document.querySelector("#github-import");

usernameInput.value = localStorage.getItem(USERNAME_KEY) || "";

importButton.addEventListener("click", async () => {
  const username = usernameInput.value.trim();

  if (!username) {
    feedback.textContent = "Enter a GitHub username.";
    return;
  }

  importButton.disabled = true;
  feedback.textContent = "Importing builders from GitHub...";

  try {
    const people = await GitHubAPI.following(username);

    const merged = new Map(
      builders.map(builder => [
        builder.login.toLowerCase(),
        builder
      ])
    );

    for (const person of people) {
      merged.set(person.login.toLowerCase(), person);
    }

    builders = [...merged.values()];

    localStorage.setItem(
      BUILDERS_KEY,
      JSON.stringify(builders)
    );

    localStorage.setItem(USERNAME_KEY, username);

    feedback.textContent =
      `Imported ${people.length} followed builders.`;

    renderBuilders();

  } catch (error) {
    feedback.textContent = error.message;
  } finally {
    importButton.disabled = false;
  }
});

// Refresh activity button
const refreshButton = document.querySelector("#refresh-activity");
const activityFeedback = document.querySelector("#activity-feedback");

refreshButton.addEventListener("click", async () => {
  const username = localStorage.getItem(USERNAME_KEY);

  if (!username) {
    activityFeedback.textContent =
      "Import your GitHub following list first.";
    return;
  }

  refreshButton.disabled = true;
  activityFeedback.textContent = "Checking recent activity...";

  try {
    const events = await GitHubAPI.receivedEvents(username);

    const lookup = new Map(
      builders.map(builder => [
        builder.login.toLowerCase(),
        builder.login
      ])
    );

    const observed = new Set();

    for (const event of events) {
      const login = lookup.get(event.actor.login.toLowerCase());

      if (!login) continue;

      observed.add(login);

      const cached = activity[login] || {
        checkedAt: 0,
        events: []
      };

      const observation = {
        type: event.type,
        created_at: event.created_at,
        repo: event.repo.name
      };

      const combined = [...cached.events, observation];

      const unique = new Map(
        combined.map(e => [
          `${e.created_at}:${e.type}:${e.repo}`,
          e
        ])
      );

      activity[login] = {
        checkedAt: cached.checkedAt,
        events: [...unique.values()]
          .sort((a, b) =>
            b.created_at.localeCompare(a.created_at)
          )
          .slice(0, 5)
      };
    }

    localStorage.setItem(
      ACTIVITY_KEY,
      JSON.stringify(activity)
    );

    activityFeedback.textContent =
      `Observed activity from ${observed.size} of ` +
      `${builders.length} builders.`;

    renderBuilders();

  } catch (error) {
    activityFeedback.textContent = error.message;
  } finally {
    refreshButton.disabled = false;
  }
});