const GitHubAPI = {
  async getPages(path, maxPages = 10) {
    const results = [];
    let url = new URL(`https://api.github.com/${path}`);

    url.searchParams.set("per_page", "100");

    for (let page = 1; page <= maxPages; page++) {
      url.searchParams.set("page", page);

      const response = await fetch(url);

      if (!response.ok) {
        if (response.status === 403 || response.status === 429) {
          throw new Error(
            "GitHub API access limited. Please try again later."
          );
        }

        throw new Error(`GitHub API error: ${response.status}`);
      }

      const data = await response.json();

      results.push(...data);

      if (!response.headers.get("Link")?.includes('rel="next"')) {
        break;
      }
    }

    return results;
  },

  async following(username) {
    const users = await this.getPages(
      `users/${encodeURIComponent(username)}/following`
    );

    return users.map(user => ({
      login: user.login,
      avatar_url: user.avatar_url,
      html_url: user.html_url
    }));
  },

  async receivedEvents(username) {
    return this.getPages(
      `users/${encodeURIComponent(username)}/received_events/public`,
      3
    );
  }
};