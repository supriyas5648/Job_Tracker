# Setup Guide — AI Job Application Tracker

A MERN app that scans your Gmail daily, detects job-application emails, and shows them on a dashboard.

## 1. Prerequisites

- Node.js 18+
- A MongoDB Atlas cluster (free tier is fine)
- A Google Cloud project with the **Gmail API** enabled

## 2. Google Cloud / OAuth configuration

1. Go to <https://console.cloud.google.com/> → create/select a project.
2. **APIs & Services → Library** → enable **Gmail API**.
3. **APIs & Services → OAuth consent screen**:
   - User type: External. Add your Google account under **Test users**.
   - Add scopes: `userinfo.email`, `userinfo.profile`, and `.../auth/gmail.readonly`.
4. **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Web application**.
   - **Authorized JavaScript origins:** `http://localhost:5173`
   - You will get a **Client ID** and **Client Secret**.

> This app uses the `@react-oauth/google` **auth-code** flow, so the backend
> `GOOGLE_REDIRECT_URI` is the literal value `postmessage` (already set in
> `.env`). No redirect URL needs to be registered for that flow.

## 3. Backend

```bash
cd backend
npm install
```

Fill in `backend/.env`:

| Variable | Value |
| --- | --- |
| `MONGO_URI` | Atlas connection string |
| `JWT_SECRET` | any long random string |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | from step 2 |
| `GOOGLE_REDIRECT_URI` | `postmessage` |
| `TOKEN_ENCRYPTION_KEY` | run: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |

Run it:

```bash
npm run dev      # http://localhost:5000
```

## 4. Frontend

```bash
cd frontend
npm install
cp .env.example .env
```

Set in `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=<same client id as the backend>
```

Run it:

```bash
npm run dev      # http://localhost:5173
```

## 5. Using the app

1. Open <http://localhost:5173> → **Continue with Google** (grant Gmail read access).
2. Go to **Settings** → pick your daily scan time.
3. Click **Scan Gmail Now** on the dashboard to test immediately.
4. The cron scheduler (in `backend/src/jobs/scanScheduler.js`) re-scans each
   user automatically at their chosen time.

## 6. How it works

```
Login (Google OAuth, auth-code flow)
   └─ backend exchanges code → access + refresh tokens
   └─ refresh token encrypted (AES-256-GCM) and stored on the User
Daily cron tick (every minute)
   └─ finds users whose scanTime == now and not yet scanned today
   └─ Gmail search for application phrases since lastScanAt
   └─ parserService extracts company / role / platform
   └─ dedup by (userId, gmailMessageId) unique index
   └─ store Applications in MongoDB → dashboard reflects them
```

## API summary

| Method | Route | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/google` | — | Exchange Google code → JWT |
| GET | `/api/auth/me` | ✓ | Current user |
| PATCH | `/api/auth/me` | ✓ | Update scan time |
| POST | `/api/gmail/connect` | ✓ | Connect Gmail later |
| POST | `/api/gmail/scan` | ✓ | On-demand scan |
| GET | `/api/applications` | ✓ | List (filter/search/paginate) |
| GET | `/api/applications/stats` | ✓ | Dashboard stats |
| GET | `/api/applications/:id` | ✓ | One application |
| PATCH | `/api/applications/:id` | ✓ | Update status/fields |
| DELETE | `/api/applications/:id` | ✓ | Delete |
