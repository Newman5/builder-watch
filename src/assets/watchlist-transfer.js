const exportButton = document.querySelector("#export-watchlist");
const importButton = document.querySelector("#import-watchlist");
const fileInput = document.querySelector("#watchlist-file");
const transferFeedback = document.querySelector("#transfer-feedback");

exportButton.addEventListener("click", () => {
  const data = JSON.stringify(Watchlist.export(), null, 2);

  const blob = new Blob([data], {
    type: "application/json"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  const date = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `builder-watch-${date}.json`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);

  transferFeedback.textContent =
    `Exported ${Watchlist.count()} projects.`;
});

importButton.addEventListener("click", () => {
  fileInput.click();
});

fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0];

  if (!file) return;

  try {
    const data = JSON.parse(await file.text());

    const known = new Map(
      [...document.querySelectorAll(".project[data-repo]")]
        .map(card => [
          card.dataset.repo.toLowerCase(),
          card.dataset.repo
        ])
    );

    if (Array.isArray(data?.projects)) {
      data.projects = data.projects.map(repo =>
        typeof repo === "string"
          ? known.get(repo.toLowerCase()) || repo
          : repo
      );
    }

    const result = Watchlist.import(data);

    filterProjects();

    const unknown = Watchlist.get().filter(
      repo => !known.has(repo.toLowerCase())
    ).length;

    transferFeedback.textContent =
      `Added ${result.added} projects. ` +
      `${result.total} total followed projects.` +
      (unknown
        ? ` ${unknown} not in the current Explorer dataset.`
        : "");

  } catch (error) {
    transferFeedback.textContent =
      `Import failed: ${error.message}`;
  } finally {
    fileInput.value = "";
  }
});