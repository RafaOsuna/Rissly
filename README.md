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
- **Access Control & User Management**:
  - Local registration & sign-in (`scrypt` password hashing + HTTP-only sessions).
  - **Google OAuth 2.0** sign-in (*Continue with Google*).
  - First registered user automatically receives **Administrator** privileges (`admin`) with access to the registered users list in **Settings → Users**.
  - Users can update their email, password, and dedicated **Mobile Sync App Password**.
- **Smart Views & Reading Workflows**:
  - Smart Views: *All Articles* (shows unread count when *Unread only* is active), *Unread*, *Starred*, *Read Later*, *Recently Read*.
  - Default **Unread only** filter on the main page (toggleable anytime).
  - 4 View Modes: *List*, *Magazine*, *Cards*, *Expanded*.
  - **Full-Text Extraction** (`@mozilla/readability`) to read full articles without leaving the app.
  - **Automation Rules** (automatically star, tag, mark as read, or save for later based on keywords, author, or feed).
  - **Customizable Share Menu**: Copy link, Copy title & link, System share, Email, WhatsApp, Telegram, X / Twitter, LinkedIn, Reddit, and Bluesky (individually toggleable in **Settings → General**).
  - Instant search, sort order, and keyboard shortcuts (`j`/`k`, `m`, `s`, `b`, `o`/`v`, `r`, `/`, `?`).
- **Dedicated Subscription Management**:
  - Clean management modal outside Settings with separate tabs for **Feeds** (search, status, rename, move folder, refresh, unsubscribe), **Folders** (create, rename, delete, feed counts), and **Import / Export** (OPML 2.0).
- **Rich Customization & Resizable Layout**:
  - **Resizable Columns**: Drag the vertical dividers on both the left sidebar and the right reading pane to adjust widths freely.
  - **Top Bar Reading Pane Toggle**: Show or hide the right-hand reading pane with one click (or set the default in **Settings → Interface**).
  - **Customizable Left Sidebar**: Show/hide and reorder sidebar sections (*All Articles*, *Unread*, *Starred*, *Read Later*, *Recently Read*, *Subscriptions*, *Tags*), plus collapsible *Tags* and option to hide empty folders/feeds.
  - **Interface**: Light & Dark themes + **8 Accent Colors** (*Orange*, *Blue*, *Emerald*, *Violet*, *Rose*, *Teal*, *Indigo*, *Amber*).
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

## Development & Tests

Run both the Express backend (port `3000`) and Vite hot-reload frontend (port `5173`):
```bash
npm run dev
```

Run the backend & API test suite:
```bash
npm test
```

## Environment Variables

Rissly automatically loads a local `.env` file if present (see `.env.example`).

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `3000` | HTTP server port |
| `HOST` | `0.0.0.0` | Network interface to bind |
| `RISSLY_DB_PATH` | `./data/rissly.db` | Path to the SQLite database file |
| `GOOGLE_CLIENT_ID` | *(optional)* | Google OAuth 2.0 Client ID for "Continue with Google" |
| `GOOGLE_CLIENT_SECRET` | *(optional)* | Google OAuth 2.0 Client Secret |
| `GOOGLE_REDIRECT_URI` | *(auto)* | Optional override for Google OAuth callback URL |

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
