# Arjun L — Portfolio (Laravel 13)

Personal portfolio of **Arjun L**, full stack software developer in Chennai: an interactive 3D portfolio front end with an enquiry form and a chat-style enquiry assistant, backed by a Laravel 13 API.

- **Live (full Laravel app):** <https://jun-portfolio.onrender.com/> — single-page portfolio at the domain root, API at `/api/enquiry`
- **Static mirror (GitHub Pages):** <https://arju2406.github.io/jun_portfolio/>

## Features

- Interactive 3D portfolio built with Three.js — skills globe, keycap skills and 3D project showcases
- Single-page site served at `/` (no sub-folder path); assets are `icons.js` and `scenes.js` next to the page
- Enquiry form **and** step-by-step chat assistant that fill the same fields
- `POST /api/enquiry` endpoint with server-side validation, a hidden honeypot field and rate limiting (5 requests/minute)
- Phone fields accept only digits, spaces, `(`, `)`, `-` and an optional leading `+`, while typing or pasting
- `ENQUIRY_URL` is chosen at runtime: `/api/enquiry` at a domain root, `/jun_portfolio/api/enquiry` under the local XAMPP alias, and empty on `*.github.io` (built-in Gmail / email-app / copy fallback)
- Feature tests for the page, enquiry validation, honeypot and email flow

## Tech stack

- Laravel 13 (`laravel/framework` 13.x), PHP 8.3+ (tested on PHP 8.4)
- SQLite (default Laravel 13 database)
- Vanilla JS + Three.js front end in `public/` ([index.html](public/index.html), [icons.js](public/icons.js), [scenes.js](public/scenes.js))

## Getting started

```bash
git clone https://github.com/Arju2406/jun_portfolio.git
cd jun_portfolio
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate
```

On Windows PowerShell, use `Copy-Item .env.example .env` and `New-Item database\database.sqlite` for the `cp` and `touch` lines.

Set `APP_URL` in `.env` to the URL you serve the app from, then start it:

```bash
php artisan serve
```

Open <http://localhost:8000/>.

## Email

Enquiries are sent to the address configured in `EnquiryController`. Locally, `.env` can use `MAIL_MAILER=log` so enquiries are written to `storage/logs/laravel.log`.

To send real email with Gmail, add an [app password](https://myaccount.google.com/apppasswords) (not your normal password) to `.env` and run `php artisan config:clear`:

```dotenv
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_SCHEME=smtp
MAIL_USERNAME=your-address@gmail.com
MAIL_PASSWORD="your app password"
MAIL_FROM_ADDRESS=your-address@gmail.com
MAIL_FROM_NAME="Arjun Portfolio"
```

Keep `.env` out of version control — it is already listed in `.gitignore`.

> **Render Free note:** Render blocks outbound SMTP ports (`25`, `465`, `587`) on Free web services, so Gmail SMTP times out there even with correct credentials. On Render Free, send email through an HTTPS email API (port 443) such as Resend, or upgrade the service to a paid instance to use SMTP.

## API

| Method | URI | Description |
| --- | --- | --- |
| `POST` | `/api/enquiry` | Sends a project enquiry. Rate limited to 5 requests per minute. |

Request body (JSON):

```json
{
  "title": "Kitchen website redesign",
  "phone": "+91 98765 43210",
  "email": "visitor@example.com",
  "description": "I need a new portfolio and ordering site for my business.",
  "website": ""
}
```

- `title` (required, max 120), `phone` (required, 8–15 digits with optional `+`, spaces, `()`, `-`), `email` (optional), `description` (required, 10–1500 chars)
- `website` is a honeypot: if filled, the request is silently accepted and nothing is sent
- Success: `200 {"status":1,"message":"Enquiry sent"}` · Validation error: `422` · Mail failure: `500 {"status":0,"message":"Enquiry could not be sent"}`

## Local XAMPP setup (`http://localhost/jun_portfolio/`)

The site is served from the `public/` folder through an Apache alias:

```apache
# D:\xampp\apache\conf\extra\httpd-jun_portfolio.conf (included from httpd.conf)
Alias /jun_portfolio "D:/xampp/htdocs/jun_portfolio/public"

<Directory "D:/xampp/htdocs/jun_portfolio/public">
    Options +FollowSymLinks -MultiViews -Indexes
    AllowOverride All
    Require all granted
</Directory>
```

- `routes/web.php` serves `public/index.html` directly at `/` and permanently redirects old `/portfolio` and `/portfolio/index.html` links to `/`.
- `public/.htaccess` contains `RewriteBase /jun_portfolio/` for the sub-folder alias (the Render image strips that line during build).
- Apache needs `mod_rewrite` enabled and a restart after editing `httpd.conf`.

## Deploying

### Render (Docker, full Laravel app)

Live at <https://jun-portfolio.onrender.com/>. The repo includes:

- `Dockerfile` — PHP 8.4 + Apache, Laravel extensions, Composer, SQLite migrations; serves `public/` and strips `RewriteBase /jun_portfolio/`
- `docker/entrypoint.sh` + `docker/apache-vhost.conf` — Apache listens on Render's runtime `$PORT`, `DocumentRoot /var/www/html/public`
- `render.yaml` — free web service `jun-portfolio` in Singapore, health check `/up`, auto-deploy `main`, production env vars; `APP_KEY` and `MAIL_PASSWORD` are `sync: false` secrets
- `bootstrap/app.php` trusts Render's proxy headers so HTTPS URLs are generated

Render runs `index.html` at `/` and the API at `/api/enquiry`. The service is live with `APP_KEY`, `APP_URL`, `MAIL_PASSWORD` set via the Render API.

#### Render Free cold starts (502 Bad Gateway)

Render spins Free web services down after 15 minutes idle. While the container wakes (10–60s) Render's own edge may return **502 Bad Gateway** — before traffic reaches Laravel, so it can't be replaced by an app template. A branded waking page is hosted on GitHub Pages:

- **Waking gateway:** <https://arju2406.github.io/jun_portfolio/wake.html> — shows "Waking up the studio" and pings `/awake.svg` on Render, then redirects automatically once the server is awake (the source is `public/wake.html`; reuse it as the 502 body behind any proxy).
- **Automatic 502 redirect on the Render URL (returning visitors):** `public/sw.js` is registered from `/` after a successful load. On later visits, if Render answers 502/503/504 or takes longer than 4.5s, the service worker redirects the navigation to the wake page; after `/awake.svg` loads it redirects back to `https://jun-portfolio.onrender.com/`, where the worker lets the 200 page through. First-time visitors (no worker installed yet) still see Render's own 502, so share the waking gateway URL as the entry point if that matters.
- **Instant mirror (never sleeps):** <https://arju2406.github.io/jun_portfolio/>

To avoid the cold start entirely, upgrade to a paid Render instance or keep the service warm with a scheduled ping to `/up` (note the 750 free instance-hours/month per workspace).

### GitHub Pages (static mirror, automatic)

`.github/workflows/pages.yml` runs on pushes to `main` touching `public/index.html`, `public/icons.js`, `public/scenes.js`, `public/wake.html`, `public/awake.svg` or the workflow itself. It copies those files into a Pages artifact and deploys to <https://arju2406.github.io/jun_portfolio/>. Because the hostname ends in `.github.io`, the page automatically disables the API and uses its built-in **Send with Gmail / Use my email app / Copy enquiry** fallback.

## Tests

```bash
php artisan test
```

Covers the root page and old-URL redirect, plus the enquiry endpoint (valid, optional email, honeypot, invalid payloads) — 7 tests.

## Project structure

```
app/Http/Controllers/EnquiryController.php   Enquiry validation + mail
public/index.html                            Portfolio front end (markup, styles, form/chat logic)
public/icons.js, public/scenes.js            Inline icons and Three.js 3D scenes
public/wake.html, public/awake.svg           Branded "waking server" gateway for Render cold starts
public/sw.js                                 Service worker: 502 on / -> wake page -> back when 200
routes/api.php                               POST /api/enquiry
routes/web.php                               / serves public/index.html
tests/Feature/                               Page + enquiry feature tests
Dockerfile, render.yaml, docker/             Render deployment
.github/workflows/pages.yml                  GitHub Pages deployment
```
