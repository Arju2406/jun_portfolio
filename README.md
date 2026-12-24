# Arjun L — Portfolio (Laravel 13)

Personal portfolio of **Arjun L**, full stack software developer in Chennai: an interactive 3D portfolio front end with an enquiry form and a chat-style enquiry assistant, backed by a Laravel 13 API that emails each enquiry.

**Live site (static front end):** <https://arju2406.github.io/jun_portfolio/>

GitHub Pages only serves static files, so the live site runs the portfolio page in static mode: the enquiry form/chat uses its built-in **Send with Gmail / Use my email app / Copy enquiry** fallback because PHP/Laravel cannot execute on GitHub Pages. The Laravel API version runs locally and on any PHP host.

## Features

- Interactive 3D portfolio built with Three.js — skills globe, keycap skills and 3D project showcases
- Enquiry form **and** step-by-step chat assistant that fill the same fields
- `POST /api/enquiry` endpoint with server-side validation, a hidden honeypot field and rate limiting (5 requests/minute)
- Enquiries delivered by email via SMTP (works with a Gmail app password)
- Phone fields accept only digits, spaces, `(`, `)`, `-` and an optional leading `+`, while typing or pasting
- Feature tests for the redirect, validation, honeypot and email flow

## Tech stack

- Laravel 13 (`laravel/framework` 13.x), PHP 8.3+ (tested on PHP 8.4)
- SQLite (default Laravel 13 database)
- Vanilla JS + Three.js front end in `public/portfolio/`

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

Open <http://localhost:8000/portfolio/index.html> when serving from the domain root (with `php artisan serve`, change `ENQUIRY_URL` in `public/portfolio/index.html` to `'/api/enquiry'`).

## Email

Enquiries are sent to the address configured in `EnquiryController`. Locally, `.env` can use `MAIL_MAILER=log` so enquiries are only written to `storage/logs/laravel.log`.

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

## Local XAMPP setup (`http://localhost/jun_portfolio`)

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

`public/.htaccess` contains `RewriteBase /jun_portfolio/` for the sub-folder alias, `routes/web.php` redirects `/` to `/portfolio/index.html`, and `ENQUIRY_URL` in `public/portfolio/index.html` points to `/jun_portfolio/api/enquiry`.

Apache needs `mod_rewrite` enabled and a restart after editing `httpd.conf`. If you deploy at a domain root instead, remove `RewriteBase`, set `ENQUIRY_URL` to `/api/enquiry`, and point the web root at `public/`.

## Deploying the site

- **GitHub Pages (automatic):** `.github/workflows/pages.yml` runs on every push to `main` that touches `public/portfolio/**`. It copies `index.html`, `icons.js` and `scenes.js` into a static artifact, switches `ENQUIRY_URL` to `''` (Gmail / mail-app / copy fallback mode) and deploys to <https://arju2406.github.io/jun_portfolio/>.
- **Full Laravel deployment (with server-side email):** deploy the repository to a PHP 8.3+ host with the web root pointed at `public/`, set the `APP_*`, `DB_*` and `MAIL_*` environment variables (see Email above) and keep `ENQUIRY_URL='/jun_portfolio/api/enquiry'` (or `/api/enquiry` at a domain root).
- **Render (Docker):** the repo includes a `Dockerfile`, `docker/` (Apache vhost + entrypoint that listens on Render's `$PORT`) and a `render.yaml` Blueprint for a free web service named `jun-portfolio` in the Singapore region.

### Deploying on Render

1. In the Render Dashboard choose **New → Blueprint** and connect this GitHub repo (or run the Render API / CLI against the repo).
2. Render reads `render.yaml` and builds the `Dockerfile`. Two secrets are marked `sync: false` and must be provided:
   - `APP_KEY` — generate with `php artisan key:generate --show`
   - `MAIL_PASSWORD` — the Gmail app password for `larjun2406@gmail.com`
3. Deploy. Render serves the app at the service URL (for example `https://jun-portfolio.onrender.com`); set `APP_URL` to that URL in the service's Environment settings.
4. Check `GET /up` returns 200 and send an enquiry from the live site.

The Docker image serves the app at the domain root: it removes `RewriteBase /jun_portfolio/` from `public/.htaccess` and switches `ENQUIRY_URL` to `/api/enquiry` during the build. Runtime settings come from `render.yaml`: `APP_ENV=production`, `APP_DEBUG=false`, cookie sessions, file cache, sync queue, logs to stderr, and Gmail SMTP. Free Render services spin down after idle time and wake on the next request.

## Tests

```bash
php artisan test
```

Covers the root redirect, the enquiry endpoint (valid/optional-email/honeypot/invalid payloads) — 7 tests.

## Project structure

```
app/Http/Controllers/EnquiryController.php   Enquiry validation + mail
public/portfolio/index.html                  Portfolio front end (markup, styles, form/chat logic)
public/portfolio/icons.js, scenes.js         Inline icons and Three.js 3D scenes
routes/api.php                               POST /api/enquiry
routes/web.php                               / -> /portfolio/index.html
tests/Feature/                               Redirect + enquiry feature tests
```
