# Rissly — Modern RSS & Atom Feed Reader

**Rissly** is a fast, self-hosted RSS and Atom feed reader inspired by **Google Reader** and **Inoreader**, featuring a clean modern interface, full-text article extraction, automation rules, OPML import/export, keyboard shortcuts, and a built-in **English / Español** language switcher.

---

## Features

- **RSS & Atom Support + Auto-Discovery**: Paste any website URL and Rissly automatically detects its RSS/Atom feed.
- **Google Reader & Inoreader Workflows**:
  - Folders / Categories & Custom Tags
  - Smart Views: *All Articles*, *Unread*, *Starred*, *Read Later*, *Recently Read*
  - 4 View Modes: *List*, *Magazine*, *Cards*, *Expanded*
  - **Full-Text Extraction** (Readability) to read full articles without leaving the app
  - **Automation Rules** (automatically star, tag, mark as read, or save for later based on keywords/feeds)
  - **OPML 2.0 Import & Export**
  - Instant search, unread-only filter, and sort order
  - Keyboard shortcuts (`j`/`k`, `m`, `s`, `b`, `o`/`v`, `r`, `/`, `?`)
- **Bilingual UI (EN / ES)**: Instant language toggle between English and Spanish.
- **Light, Dark & Sepia Themes**: Comfortable reading day or night.
- **Zero-Config SQLite Persistence**: Uses Node.js built-in `node:sqlite` (no native C++ compiler required).

---

## Installation & Running

### Option 1: Docker (Recommended for Windows, macOS & Linux)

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
   Your feeds, articles, and settings are persisted in `./data/rissly.db`.

**Using plain `docker` CLI**:
```bash
docker build -t rissly .
docker run -d -p 3000:3000 -v rissly_data:/app/data --name rissly rissly
```

---

### Option 2: Native Installation (Windows, macOS & Linux)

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
1. Install Node.js 22+ / 24+ (e.g., via NodeSource, `nvm`, or your distro package manager):
   ```bash
   # Example using nvm:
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

## Mobile App Sync (FreshRSS / Google Reader API)

Rissly includes a **FreshRSS / Google Reader compatible API** (`/api/greader.php`), so you can sync your subscriptions, unread counts, and starred articles with mobile apps like **Agr Reader**, **Reeder**, **NetNewsWire**, **FeedMe**, and **ReadYou**:

1. In your mobile app, choose **FreshRSS** (or **Google Reader**).
2. Enter Server URL: `http://<your-server>:3000/api/greader.php`
3. Enter your Rissly username and password (or set an App Password in **Settings → Users** if you signed in with Google).

---

## Development Mode

Run both the Express backend (port `3000`) and Vite hot-reload frontend (port `5173`):
```bash
npm run dev
```

## Running Tests

```bash
npm test
```

## Environment Variables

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
| `?` | Show shortcuts help |
| `Esc` | Close modal or reader |
