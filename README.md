# Digital ID Management System

A focused full-stack employee digital ID system. Administrators create employee records and print QR codes; the QR code opens a mobile-friendly public information card containing only fields explicitly approved for disclosure.

## Stack

- React + Vite + Tailwind CSS
- Express + MongoDB/Mongoose
- JWT in HTTP-only cookies, bcrypt, Helmet, CORS, and rate limits
- Multer for photographs and `qrcode` for dynamic PNG/SVG QR output

## Run locally

Prerequisites: Node.js 20+ and a running MongoDB instance.

1. Copy environment examples and set secure values:

   ```bash
   cp .env.example server/.env
   cp client/.env.example client/.env
   ```

2. Set `PUBLIC_BASE_URL` in `server/.env` to the public URL visitors will open after scanning. For local testing it can be `http://localhost:5173`; for phones on a network, use an HTTPS tunnel or deployed frontend URL. It is embedded in every QR code at creation time.

3. Install packages and start the application. When `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set, the backend automatically provisions the initial administrator on startup. The seed command remains useful for manual/local setup:

   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   npm run seed
   npm run dev
   ```

4. Open `http://localhost:5173`, log in using `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then create a record.

## Production deployment

- Deploy the Vite `client/dist` build to a static host. Set `VITE_API_URL` to the HTTPS API URL during its build.
- Deploy the Express `server` separately. Set `FRONTEND_URL` to the deployed frontend origin, `PUBLIC_BASE_URL` to that same public frontend origin, `NODE_ENV=production`, a strong `JWT_SECRET`, and an Atlas/production `MONGO_URI`.
- Serve both apps over HTTPS. Secure cookies are enabled in production and cross-site deployments require HTTPS.
- If the frontend and API use different domains, `FRONTEND_URL` must be the **exact** frontend browser URL (for example, `https://your-app.vercel.app`, with no trailing slash). The API sends a secure cross-site HTTP-only cookie automatically for HTTPS origins. Redeploy the API, then sign in again so the browser receives the new cookie. Multiple approved frontend origins may be comma-separated.
- `PUBLIC_BASE_URL` must be the **frontend** URL, never the API/Render backend URL. A scanned code must open `https://your-frontend.example/id/<token>`. After changing it, redeploy the API and download a fresh QR image; old downloaded/printed QR images still contain their old URL.
- The built frontend includes a `_redirects` SPA fallback for Netlify/Cloudflare-style static hosting. Vercel rewrites are included in both `vercel.json` locations, covering deployments rooted at either the repository or `client` folder. On Render Static Sites, add a rewrite from `/*` to `/index.html` with status `200`. This is required so a direct mobile visit to `/id/<token>` loads React instead of the host's 404 page.
- Local photo storage is configurable with `UPLOAD_DIR`, so a production server can mount a persistent disk volume there. For multi-instance or ephemeral production hosts, replace the Multer disk storage in `server/src/middleware/upload.js` with an object-store adapter (S3, Cloudinary, etc.) and store its persistent URL in `photoUrl`.

## Security and privacy notes

- There is intentionally no public registration. The backend automatically creates or synchronizes the environment-configured initial admin whenever it starts; `npm run seed` provides the same action for manual/local setup. Set these variables only in the backend's private environment, never in frontend variables.
- All management APIs require the signed HTTP-only cookie. The server validates inputs, restricts image formats/sizes, uses unique ID and token indexes, and applies rate limits.
- QR codes contain only an unpredictable public URL, never employee information. They are generated again on demand from the stored token, so edits do not change the QR code.
- Public API responses are constructed field-by-field. Phone number, parent name, date of birth, blood group, address, and photo stay private unless the administrator explicitly marks each as approved for public display.
- Deactivation takes effect immediately: public lookups return an unavailable message. The public page and endpoint send noindex directives, but noindex does not make a shared URL private—anyone with the QR URL can access its approved fields.

## Essential verification checklist

After starting the project, verify:

1. Admin login and logout, including access rejection in a private browser window.
2. Creating a record with a JPG/PNG/WebP photo and downloading both QR formats.
3. Scanning the generated QR from a real mobile camera/Lens after `PUBLIC_BASE_URL` points to a reachable HTTPS frontend.
4. Editing a record and confirming its copied public URL is unchanged.
5. Checking that only selected public fields render, then deactivating it and reloading the public URL.
6. Attempting a duplicate ID card number and an oversized/unsupported upload to confirm validation.

The project uses fictional test data only; do not seed personal information during development.
