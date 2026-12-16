# Orbit — Northwestern DISC

Orbit is a small social-connection web app for Northwestern students. It is designed around a simple question: **who might I be glad I met this week?**

This is my React frontend for DISC Assignments 3–5. I built the interface from the Orbit wireframe, then expanded it into a few connected pages instead of keeping everything on one screen:

- **Discover** — search and filter a directory of student profiles.
- **Create profile** — submit a new profile to the users API with a form.
- **Profile** — fetch one profile through a dynamic route, save it, edit it, or delete it.
- **Saved** — keep a private shortlist in local storage.
- **About** — explain the idea and the design choices behind it.

The React version keeps the visual language from the earlier Orbit design and adds component-based rendering, routing, state, and API data. The Assignment 3 practice page is available at `/assignment-3`; its implementation is in `src/Assignment3.jsx` and `src/Assignment3.css`.

## What I practiced

- React components and JSX (`NavBar`, `PersonCard`, page components)
- `useState` for the directory, loading/error state, search, filter, and saved profiles
- `useEffect` for the API request and persisting saved profiles
- `react-router-dom` for multiple pages and the `/people/:id` route
- `fetch` to retrieve users from the Orbit users API
- `POST`, `PUT`, and `DELETE` requests for profile management
- Loading, empty, and error states when the API is slow or unavailable

## Run locally

```bash
npm install
npm run dev
```

For Assignment 5, start the separate `orbit-users-api` project first. The frontend reads its URL from `VITE_API_URL` and defaults to `http://localhost:3000/users`.

## Assignments 5–7

The frontend work for Assignments 5–7 is kept in this repository. The app fetches profiles from the Orbit API, uses Supabase login before opening Discover, and keeps the frontend Supabase key in `.env` rather than committing it to GitHub. The backend repository contains the PostgreSQL and Supabase code used by this app.

To use the Assignment 6/7 version locally, the frontend `.env` should contain `VITE_API_URL`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY` (or the current Supabase publishable key).
