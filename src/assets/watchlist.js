const Watchlist = {
  key: "builder-watch:following",

  get() {
    try {
      const data = JSON.parse(localStorage.getItem(this.key));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  },

  save(projects) {
    localStorage.setItem(this.key, JSON.stringify(projects));
    return projects;
  },

  has(repo) {
    return this.get().includes(repo);
  },

  toggle(repo) {
    const projects = this.get();

    const updated = projects.includes(repo)
      ? projects.filter(item => item !== repo)
      : [...projects, repo];

    return this.save(updated);
  },

  count() {
    return this.get().length;
  },

  export() {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      projects: this.get()
    };
  },

  import(data) {
    if (
      !data ||
      data.version !== 1 ||
      !Array.isArray(data.projects)
    ) {
      throw new Error("Invalid Builder Watch file.");
    }

    const validRepo = /^[a-zA-Z0-9-]+\/[a-zA-Z0-9_.-]+$/;

    if (!data.projects.every(repo =>
      typeof repo === "string" &&
      validRepo.test(repo)
    )) {
      throw new Error("Invalid repository identifiers.");
    }

    const existing = this.get();

    const merged = new Map(
      existing.map(repo => [repo.toLowerCase(), repo])
    );

    data.projects.forEach(repo => {
      if (!merged.has(repo.toLowerCase())) {
        merged.set(repo.toLowerCase(), repo);
      }
    });

    const updated = [...merged.values()];

    this.save(updated);

    return {
      added: updated.length - existing.length,
      total: updated.length
    };
  }
};