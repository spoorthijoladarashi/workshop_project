# VV Login

VV Login is a student account app with a React frontend and a separate Bun/Express API backend. MongoDB Atlas stores accounts.

## Project structure

```text
vv-login/
├── backend/
│   ├── models/          # Mongoose user model
│   ├── routes/          # Signup, login, profile and account APIs
│   ├── server.ts        # API server (port 3000)
│   └── tsconfig.json
├── frontend/
│   ├── public/          # Static assets, including the VVIT campus photo
│   ├── src/             # React pages, API client and styles
│   ├── index.html
│   └── vite.config.ts   # Dev server and /api proxy
├── shared/              # Types and department/semester definitions
├── .env.example
└── package.json         # Workspace scripts
```

## Requirements

- Node.js and npm
- [Bun](https://bun.sh) (the API uses `Bun.password` for password hashing)
- A MongoDB Atlas connection string

## Setup

1. Install the workspace dependencies from the project root:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env` in the project root and set `MONGODB_URI` to your Atlas connection string. Keep `.env` private.

3. Start the frontend and backend together:

   ```sh
   npm run dev
   ```

4. Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The Vite dev server proxies `/api` requests to the backend at `http://localhost:3000`.

The backend can also be started separately with `npm run dev:backend`, and the frontend with `npm run dev:frontend`. Both commands are run from the project root. Set `FRONTEND_ORIGIN` in `.env` to the frontend origin when using a different host or port.

## Production build

Build and typecheck the React frontend:

```sh
npm run build
```

The frontend build is written to `frontend/dist`. Deploy that static build separately from the API. For a separately hosted frontend, set `VITE_API_URL` to the backend URL when building and set `FRONTEND_ORIGIN` in the backend environment to the frontend's origin.

Run both TypeScript checks with:

```sh
npm run typecheck
```
