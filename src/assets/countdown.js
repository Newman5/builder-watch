const deadline = Date.parse("2026-12-13T18:00:00Z");
const display = document.querySelector("#submission-countdown");

function updateCountdown() {
  const remaining = deadline - Date.now();

  if (remaining <= 0) {
    display.textContent = "Submission deadline passed";
    return;
  }

  const seconds = Math.floor(remaining / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  display.textContent =
    `${hours}h ${minutes}m ${secs}s`;
}

updateCountdown();
setInterval(updateCountdown, 1000);