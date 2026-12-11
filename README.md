# Builder Watch

>create an issue if I missed your project

**See what people are building.**

Builder Watch is a lightweight, open-source tool for following the activity of a community of builders. It brings together public GitHub activity to help people discover projects, follow fellow builders, and develop situational awareness of a community.

🌐 [Visit Builder Watch](https://newman5.github.io/builder-watch/)

## Why Builder Watch?

During a hackathon, dozens or even hundreds of builders may be working on projects simultaneously. Much of this activity happens in separate repositories, conversations, and communication channels.

It can be difficult to see the bigger picture:

- What is the community building?
- Who is participating?
- What are our friends working on?
- What new projects are emerging?
- Where might there be opportunities for collaboration?
- What happens to these projects after the event ends?

Builder Watch makes this activity easier to discover and explore.

The goal is awareness, curiosity, and connection — not competition or productivity scoring.

## Features

- Curated collection of GitHub repositories.
- Recent commit activity across followed projects.
- GitHub profile pictures and contributor information.
- Expandable project cards.
- Visual indicators of recent repository activity.
- Direct links to repositories and individual commits.
- Responsive layout with light and dark modes.
- Automated daily updates through GitHub Actions.

## First Use Case: Cardano DevX Hackathon 2026

Builder Watch is being developed and tested during the Cardano DevX Hackathon, organized by alwaystrue and sponsored by Input Output, with support from the Cardano Foundation and Demeter.

The online event runs from December 10–15, 2026, and focuses on developing decentralized finance applications and protocols on Cardano.

Participants use tools including:

- [Cardano Developer Portal](https://developers.cardano.org/)
- [cardano-init](https://github.com/input-output-hk/cardano-init)
- [ContractsLibrary](https://github.com/input-output-hk/contracts-library)

The hackathon requires participants to create new public GitHub repositories using cardano-init. This provides an opportunity to discover emerging projects through public repository searches and observe a cohort of builders forming around a shared event.

Our initial discovery experiment identified 284 candidate repositories referencing cardano-init within a 36-hour period.

These discoveries are not an official participant list. Repository matches may include experiments, duplicate projects, or work unrelated to the hackathon.

[Visit the official hackathon website](https://alwaystrue.io/hackathon).

## Getting Started

### Requirements

- Node.js 22 or later
- npm
- Git

### Installation

```bash
git clone https://github.com/Newman5/builder-watch.git
cd builder-watch
npm install
```

### Local Development

```bash
npm start
```

Open http://localhost:8080 in your browser.

### Production Build

```bash
npm run build
```

The generated static website is located in `_site/`.

## Following Projects

Followed repositories are maintained in:

```text
src/_data/projects.yaml
```

Add a project using its GitHub owner, repository name, and display name:

```yaml
- repo: walteru/anticipo
  name: Anticipo

- repo: jonahkoch/colab-pot
  name: Colab Pot
```

Builder Watch retrieves recent commits from these repositories during the website build.

## Project Discovery

Projects can also be discovered using GitHub repository searches.

For example, searching for public repositories referencing cardano-init and created during the Cardano DevX Hackathon provides a starting point for exploring the hackathon cohort.

Discovery and following serve different purposes:

- **Discovery:** Develop broad awareness of an emerging builder community.
- **Following:** Maintain more detailed awareness of selected projects and builders.

## Architecture

Builder Watch is intentionally lightweight and uses a static-site architecture.

- Eleventy (11ty) for static-site generation.
- Nunjucks for HTML templates.
- YAML for curated project collections.
- JSON for repository discovery data.
- GitHub REST API for public repository activity.
- Native JavaScript and CSS.
- GitHub Actions for automated builds.
- GitHub Pages for hosting.

No database or dedicated application server is required.

## Project Structure

```text
builder-watch/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── src/
│   ├── _data/
│   │   ├── activity.js
│   │   └── projects.yaml
│   ├── _includes/
│   ├── assets/
│   │   └── style.css
│   └── index.njk
├── eleventy.config.js
├── package.json
└── README.md
```

## GitHub API Authentication

Public repository activity can be retrieved without authentication, subject to GitHub's API rate limits.

An optional `GITHUB_TOKEN` environment variable supports authenticated requests.

GitHub Actions supplies a repository token during automated builds. Tokens should never be committed to the repository or included in generated website files.

## Deployment

Builder Watch is hosted on GitHub Pages.

The deployment workflow supports:

- Automatic builds when changes are pushed to the main branch.
- Scheduled daily updates.
- Manually triggered builds.

## Roadmap

### Community Awareness

Develop a big-picture view of the activity taking place across a community, including newly created repositories, recently updated projects, and emerging groups of builders.

### Builder Wall

Present the community through GitHub profile pictures. Group repositories around people rather than treating every repository as an independent participant.

### Friends and Collections

Follow selected builders and organize projects into collections associated with hackathons, communities, organizations, or personal interests.

### Project Discovery

Browse newly discovered projects, descriptions, technologies, and recent activity. Make it easy to identify interesting projects and add them to a followed collection.

### Visual Storytelling

Explore ways to communicate the collective activity of a builder community through timelines, activity maps, project categories, and interactive visualizations.

### Drill-down

Move from the community overview into individual builders, repositories, contributors, and commits.

### Beyond the Hackathon

Continue following projects after an event ends. Explore how projects evolve, how collaborations form, and how temporary cohorts develop into longer-term communities.

## Development Principles

- People before repositories.
- Awareness rather than surveillance.
- Discovery rather than ranking.
- Public information and transparent data sources.
- Simple, maintainable, open-web tooling.
- Exploratory and iterative development.

## Contributing

Ideas, feedback, bug reports, and contributions are welcome.

Open a GitHub issue to suggest an improvement or discuss a potential feature.

## Project Origins

Builder Watch grew out of the Builder Season Playbook and experiments with supporting communities of builders through shared activity, accountability, and collaboration.

It is an independent community experiment and is not an official hackathon platform.