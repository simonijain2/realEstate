# Deployment settings for the real-estate app

The source code previously sent production requests to relative `/api/...` paths, but the repository did not include a Vercel rewrite. The frontend now uses `VITE_API_URL` for the deployed API and keeps the Vite localhost proxy for local development.

## Backend host (Render or equivalent)
Set these environment variables in the backend service:

- `MONGO`: your MongoDB connection string.
- `JWT_SECRET`: a long random secret (do not commit it).
- `CLIENT_URL`: the exact deployed Vercel origin, e.g. `https://your-project.vercel.app`. If you use more than one frontend domain, separate origins with commas.
- `NODE_ENV`: `production`.
- `PORT`: only if your host requires it; the app also reads the host-provided `PORT`.

Use the repository root (`realEstate/MernEstate`) as the backend root directory, with build/install command `npm install` and start command `npm start`.

## Vercel frontend
Set `VITE_API_URL` to the backend's public base URL, without a trailing slash, e.g. `https://your-backend.onrender.com`. Then redeploy the frontend. The frontend root directory is `realEstate/MernEstate/client`; build command `npm run build`; output directory `dist`.

## Verify
Open `https://YOUR-BACKEND-DOMAIN/api/health`. It should return JSON with `success: true`. Then try sign-in. If it still returns a 500, inspect the backend service logs; the updated backend logs the actual exception. Never share your MongoDB URI or JWT secret in chat.
