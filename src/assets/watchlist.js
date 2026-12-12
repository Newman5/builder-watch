const Watchlist = {
  key: "builder-watch:following",

  get() {
    try {
      return JSON.parse(localStorage.getItem(this.key)) || [];
    } catch {
      return [];
    }
  },

  has(repo) {
    return this.get().includes(repo);
  },

  toggle(repo) {
    const projects = this.get();

    const updated = projects.includes(repo)
      ? projects.filter(item => item !== repo)
      : [...projects, repo];

    localStorage.setItem(this.key, JSON.stringify(updated));

    return updated;
  },

  count() {
    return this.get().length;
  }
};