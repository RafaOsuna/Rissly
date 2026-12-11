<p align="center">
  <img src="docs/logo.svg" alt="Rissly Logo" width="96" height="96" />
</p>

<h1 align="center">Rissly</h1>

<p align="center">
  <strong>Modern, Self-Hosted RSS &amp; Atom Feed Reader</strong>
</p>

---

**Rissly** is a fast, self-hosted RSS and Atom feed reader featuring a clean modern interface, full-text article extraction, automation rules, dedicated subscription management, mobile app sync, and multi-language support.

---

## Screenshots

### Interface Overview
| Dark Mode | Subscription Management |
| :---: | :---: |
| ![Rissly Reader Dark Mode](docs/screenshots/reader-dark.png) | ![Subscription Management](docs/screenshots/subscriptions.png) |

| Settings | Sign In / Register |
| :---: | :---: |
| ![Settings](docs/screenshots/settings.png) | ![Sign In and Register](docs/screenshots/login.png) |

| Discover Sources &amp; Topics | Light Mode |
| :---: | :---: |
| ![Discover Sources](docs/screenshots/discover.png) | ![Rissly Reader Light Mode](docs/screenshots/reader-light.png) |

### Themes Showcase
| Floating Bento &amp; Glass | Editorial Minimal |
| :---: | :---: |
| ![Floating Bento & Glass](docs/screenshots/theme-bento.png) | ![Editorial Minimal](docs/screenshots/theme-editorial.png) |

| Modern Magazine | Compact Pro / Swiss |
| :---: | :---: |
| ![Modern Magazine](docs/screenshots/theme-magazine.png) | ![Compact Pro / Swiss](docs/screenshots/theme-swiss.png) |

---

## Features

- **RSS & Atom Support + Auto-Discovery**: Paste any website URL and Rissly automatically detects its RSS/Atom feed.
- **Discover Sources & Topics**: Built-in discovery directory (Compass button in the sidebar) with 12 topics across 5 languages (**ES, EN, DE, IT, 中文**), live active-feed search via Feedly's public index (filtering out stale/inactive feeds), live iTunes podcast search, URL auto-discovery, suggestion shuffling, and one-click folder subscription.
- **Access Control & Full Multi-User Isolation**:
  - Local registration & sign-in (`scrypt` password hashing + HTTP-only sessions) and **Google OAuth 2.0** (*Continue with Google*).
  - **Full Per-User Multi-Tenancy**: Subscriptions (including custom feed titles), folders, tags, automation rules, OPML import/export, UI/reading preferences, and article states (read, starred, read-later) are completely isolated per user while sharing canonical feed fetching under the hood.
  - **3 Registration Policies** (in **Settings → Users**): *Open*, *Approval required* (visitors submit access requests with per-IP rate limiting and pending cap), and *Closed* (existing users only).
  - First registered user automatically receives **Administrator** privileges (`admin`) with live user & pending counters in the sidebar header, direct user creation, and request approval/rejection controls.
  - Users can update their email, password, and dedicated **Mobile Sync App Password**.
- **Podcasts & Media Enclosures (Audio / Video)**:
  - Automatic extraction of audio and video enclosures from `<enclosure>` and `<media:content>` tags (plus `itunes:image` artwork).
  - **Persistent Podcast Mini-Player**: Bottom audio player with Play/Pause, `-15s` / `+30s` skip, seekable progress bar, and playback speed selector (`1x`–`2x`) while browsing other feeds.
  - Inline `<video>` player and direct media download in the article reader, plus media badges in article lists and enclosure support in `/api/greader.php`.
- **Smart Views & Reading Workflows**:
  - Smart Views: *All Articles*, *Unread*, *Starred*, *Read Later*, *Recently Read*.
  - Clear **Show all | Unread only** segmented filter in the top bar (immediately hides read articles from the central stream when *Unread only* is active).
  - 4 View Modes: *List*, *Magazine*, *Cards*, *Expanded*.
  - **Automatic Full-Text Extraction** (`@mozilla/readability`) for short RSS teasers, **Next Unread** navigation across feeds and categories, and a bottom **Mark all as read** button in the article list.
  - **Automatic & On-Demand Refresh**: Periodic refresh at the configured interval (**Settings → General**), plus category-level, single-feed, and full refresh buttons with a live progress counter.
  - **Automation Rules** (automatically star, tag, mark as read, or save for later based on keywords, author, or feed).
  - **Customizable Share Menu**: Copy link, Copy title & link, System share, Email, WhatsApp, Telegram, X / Twitter, LinkedIn, Reddit, and Bluesky (individually toggleable in **Settings → General**).
  - Instant search, sort order, and keyboard shortcuts (`j`/`k`, `m`, `s`, `b`, `o`/`v`, `r`, `/`, `?`).
- **Dedicated Subscription Management & Feed Health**:
  - Clean management modal outside Settings with separate tabs for **Feeds** (search, health filter pills, rename, move folder, refresh, unsubscribe), **Folders** (create, rename, delete, feed counts), and **Import / Export** (OPML 2.0) — keeping the left sidebar safe from accidental deletions.
  - **Feed Health Monitoring**: Tracks consecutive fetch errors and last article timestamps, classifying feeds as *Healthy*, *Warning* (1–2 errors), *Failing* (3+ errors), or *Inactive* (>90 days without new posts).
- **Progressive Web App (PWA) & Offline Reading**:
  - Installable as a standalone app (`manifest.webmanifest` + app icons) with a Service Worker (`sw.js`) that caches the app shell and recently fetched articles/feeds for offline reading.
- **Rich Customization, Themes & Instant Auto-Save**:
  - **5 UI Themes**: *Floating Bento & Glass*, *Editorial Minimal*, *Modern Magazine*, *Compact Pro / Swiss*, and *Classic*, plus Light & Dark modes and **8 Accent Colors**.
  - **Instant Auto-Save**: Every General, Interface, and Reading option saves automatically on change.
  - **Resizable Columns & Reading Pane Toggle**: Drag the vertical dividers on both the left sidebar and the right reading pane, or toggle the right reading pane from the top bar.
  - **Customizable Left Sidebar**: Show/hide and reorder sidebar sections, plus collapsible *Tags* and option to hide empty folders/feeds.
  - **Reading**: **5 Font Families** (*Modern Sans*, *Classic Serif*, *Humanist Sans*, *Editorial Book*, *Monospace*), **5 Reading Themes** (*Default*, *Warm Sepia*, *Soft Paper*, *High Contrast*, *Night Slate*), and **Font Size** (`14px`–`20px`).
- **5 Interface Languages**: **English**, **Español**, **Deutsch**, **Italiano**, and **中文** (selectable in **Settings → General**).
- **Mobile App Sync**: Standard sync API (`/api/greader.php`) compatible with popular iOS and Android RSS readers.
- **Zero-Config SQLite Persistence**: Uses Node.js built-in `node:sqlite` (no native C++ compiler required).

---

## Installation & Running

### Option 1: Prebuilt Docker Image (Arcane / Portainer / VPS)

Multi-architecture images (`linux/amd64` and `linux/arm64`) are published automatically to GitHub Container Registry (`ghcr.io/rafaosuna/rissly:latest`).

Paste this `docker-compose.yml` directly into **Arcane** (or run `docker compose up -d`):
```yaml
services:
  rissly:
    image: ghcr.io/rafaosuna/rissly:latest
    container_name: rissly
    ports:
      - "3000:3000"
    volumes:
      - rissly_data:/app/data
    environment:
      - NODE_ENV=production
      - PORT=3000
      - RISSLY_DB_PATH=/app/data/rissly.db
      # Optional: Google OAuth 2.0
      # - GOOGLE_CLIENT_ID=your_client_id
      # - GOOGLE_CLIENT_SECRET=your_client_secret
      # - GOOGLE_REDIRECT_URI=https://your-domain.com/api/auth/google/callback
    restart: unless-stopped

volumes:
  rissly_data:
```

### Option 2: Build with Docker Locally

Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows/macOS) or Docker Engine + Compose (Linux).

1. **Clone or download the repository**:
   ```bash
   git clone <your-repo-url>
   cd Rissly
   ```
2. **Start with Docker Compose**:
   ```bash
   docker compose up -d --build
   ```
3. Open **http://localhost:3000** in your browser.
   Your feeds, articles, users, and settings are persisted in `./data/rissly.db`.

**Using plain `docker` CLI**:
```bash
docker build -t rissly .
docker run -d -p 3000:3000 -v rissly_data:/app/data --name rissly rissly
```

### Environment Variables

Pass these in `docker-compose.yml` (`environment:`) or in a local `.env` file (see `.env.example`):

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `3000` | HTTP server port |
| `HOST` | `0.0.0.0` | Network interface to bind |
| `RISSLY_DB_PATH` | `./data/rissly.db` | Path to the SQLite database file |
| `GOOGLE_CLIENT_ID` | *(optional)* | Google OAuth 2.0 Client ID for "Continue with Google" |
| `GOOGLE_CLIENT_SECRET` | *(optional)* | Google OAuth 2.0 Client Secret |
| `GOOGLE_REDIRECT_URI` | *(auto)* | Optional override for Google OAuth callback URL |

---

### Option 3: Native Installation (Windows, macOS & Linux)

Requires **Node.js 22.5+** (or **Node.js 24 LTS** recommended).

#### Windows (PowerShell)
1. Install Node.js from [nodejs.org](https://nodejs.org/) or via winget:
   ```powershell
   winget install OpenJS.NodeJS.LTS
   ```
2. Install dependencies, build the frontend, and start:
   ```powershell
   cd path\to\Rissly
   npm install
   npm run build
   npm start
   ```
3. Open **http://localhost:3000** in your browser.

#### macOS (Terminal)
1. Install Node.js via [Homebrew](https://brew.sh/) or [nodejs.org](https://nodejs.org/):
   ```bash
   brew install node
   ```
2. Install, build, and start:
   ```bash
   cd /path/to/Rissly
   npm install
   npm run build
   npm start
   ```
3. Open **http://localhost:3000** in your browser.

#### Linux (Ubuntu / Debian / Fedora / Arch)
1. Install Node.js 22+ / 24+ (e.g., via `nvm` or your distro package manager):
   ```bash
   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
   nvm install 24
   ```
2. Install, build, and start:
   ```bash
   cd /path/to/Rissly
   npm install
   npm run build
   npm start
   ```
3. Open **http://localhost:3000** in your browser.

---

## Mobile App Sync

Rissly includes a standard sync API (`/api/greader.php`) so you can sync your subscriptions, unread counts, and starred articles with mobile RSS clients (such as **Agr Reader**, **Reeder**, **NetNewsWire**, **FeedMe**, and **ReadYou**):

1. In your mobile app, select **FreshRSS** or **Google Reader** server type.
2. Enter Server URL: `http://<your-server>:3000/api/greader.php`
3. Enter your Rissly username (or email) and password — or set a dedicated **App Password** in **Settings → Users** if you signed in with Google.

---

## Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `j` / `k` | Next / Previous article |
| `m` | Toggle Read / Unread |
| `s` | Toggle Starred |
| `b` | Toggle Read Later |
| `o` or `v` | Open original article in new tab |
| `r` | Refresh all feeds |
| `/` | Focus search bar |
| `?` | Open Shortcuts in Settings |
| `Esc` | Close modal or reader |

---

## License

Copyright (C) 2026 Rafa Osuna.

Rissly is free software licensed under the [GNU Affero General Public License v3.0 (AGPL-3.0)](LICENSE).
You are free to use, self-host, modify, and redistribute it under the terms of AGPL-3.0, provided that you retain original copyright notices and make any modified source code (including network/SaaS deployments) available under the same license.
