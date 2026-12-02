# Bharat Garv — Frontend

React + Vite app served at **https://kalakary.com/bharat-garv/**

## Local development

```bash
npm install
npm run dev
```

App: http://localhost:5173/bharat-garv/

For local API, switch `.env` to use the Vite proxy (`VITE_API_URL=/api`).

## Production build

```bash
npm run build
```

Output is in `dist/`. Vite `base` is `/bharat-garv/`, so assets and React Router work under that path.

API URLs come from `.env.production`:

- `VITE_API_URL=https://kalakary.com/bg-api/api`
- `VITE_ASSETS_URL=https://kalakary.com/bg-api`

## Deploy to Domainz cPanel (`kalakary.com/bharat-garv`)

Create the empty folder in File Manager if needed:

`public_html/bharat-garv`

Then pick **one** of the methods below.

### Method A — cPanel Git Version Control (recommended with this repo)

1. Push this repo to GitHub (`main`).
2. GitHub Action **Build dist for cPanel Git** builds and commits the `dist/` folder automatically.
3. In cPanel → **Git Version Control** → **Create**:
   - Clone URL: `https://github.com/heavykaushik1520/bharat-garv-client.git`
   - Repository Path: somewhere **outside** `public_html`  
     e.g. `/home/YOUR_CPANEL_USER/repositories/bharat-garv-client`
4. Open **Manage** → **Update from Remote**.
5. Click **Deploy HEAD Commit**.
6. `.cpanel.yml` copies `dist/*` into `$HOME/public_html/bharat-garv`.

Site URL: https://kalakary.com/bharat-garv/

### Method B — GitHub Actions FTP (fully automatic)

1. In GitHub → repo **Settings → Secrets and variables → Actions**, add:

| Secret | Example |
| --- | --- |
| `FTP_SERVER` | `ftp.kalakary.com` |
| `FTP_USERNAME` | your cPanel FTP user |
| `FTP_PASSWORD` | your FTP password |
| `FTP_SERVER_DIR` | `/public_html/bharat-garv/` |

2. Push to `main` (or run **Deploy to cPanel** → Run workflow).
3. Workflow builds and uploads `dist/` over FTP.

### Method C — Manual upload

```bash
npm run build
```

Upload **contents** of `dist/` (including `.htaccess`) into `public_html/bharat-garv/` via File Manager or FTP. Do not nest another `dist` folder.

## Backend CORS

On the API (`bg-api`), set:

```env
CORS_ORIGIN=https://kalakary.com
```

Restart/reload the Node API after changing it.

## SPA routes

`public/.htaccess` is copied into `dist/` on build. It rewrites client routes under `/bharat-garv/` to `index.html`.
