# Neon consultation bookings deployment

This feature turns the static consultation form into a Node.js web service backed by Neon PostgreSQL.

## Render service

The current site is a static front end. A static-site service cannot run the Node API in `server.js`. Create a **new Render Web Service** from this repository (or convert your deployment to the web-service setup) using the included `render.yaml` settings:

- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Health check: `/api/health`

Set these private environment variables on the Web Service:
- `DATABASE_URL`: Neon pooled PostgreSQL connection string (use the pooled connection string from Neon; keep the password private).
- `OWNER_PASSWORD`: a strong, unique owner-panel password.
- `SESSION_SECRET`: a long random secret (at least 32 random characters). Render can generate this from the Blueprint configuration.

Do not commit secrets to Git.

## Database

On first server start, the application creates `consultation_bookings` automatically. The equivalent SQL is also in `database/schema.sql` if you prefer to run it manually in the Neon SQL Editor.

Payment screenshots are stored as PostgreSQL BYTEA data (5 MB maximum; JPG, PNG or WEBP). They are only accessible to an authenticated owner through the dashboard.

## Owner panel

After the Web Service is deployed, open `https://YOUR-WEB-SERVICE.onrender.com/admin.html` and sign in with `OWNER_PASSWORD`.

## Domain / existing static website

The consultation page must be served by the Node Web Service for `/api/bookings` to work. If the main custom domain currently points to a separate Render Static Site, attach the custom domain to the Web Service and configure the desired redirects/domain routing before retiring the old static service. Do not expect adding environment variables to a Static Site to run this API.

## Notes

- New requests start as `pending`.
- Owner can mark requests `accepted`, `rejected`, or `pending`.
- The customer sees the 12–24 hour submission confirmation after the database confirms the insert.
- Status changes are recorded in the dashboard; automated email/SMS notifications are not configured in this version.
