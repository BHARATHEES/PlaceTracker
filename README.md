# PlaceTrack

A lean MERN Stack Student Placement Management System for students and administrators.

## Stack

- React 18 with Vite
- Node.js and Express
- MongoDB with Mongoose
- HttpOnly session cookies

## Setup

From the repository root:

```sh
cd server
npm install

cd ../client
npm install
```

## Run development servers

In separate terminals:

```sh
cd server
npm run dev
```

```sh
cd client
npm run dev
```

The server defaults to `http://localhost:5000`; the Vite client defaults to `http://localhost:5173`.

Copy `server/.env.example` to `server/.env` and update the environment values before running the application.

## Folder overview

- `server/` — Express backend, configuration, middleware placeholders, and route placeholders
- `client/` — Vite React frontend, with component, page, and API placeholders
- `server/src/index.js` — minimal Express entry point and `/health` check
