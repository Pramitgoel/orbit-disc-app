# Orbit — Northwestern DISC

Orbit is a small social-connection web app for Northwestern students. It is designed around a simple question: **who might I be glad I met this week?**

This is my React frontend for DISC Assignments 3–4. I built the interface from the Orbit wireframe, then expanded it into a few connected pages instead of keeping everything on one screen:

- **Discover** — search and filter a directory of student profiles.
- **Create profile** — submit a new profile to the users API with a form.
- **Profile** — fetch one profile through a dynamic route, save it, edit it, or delete it.
- **Saved** — keep a private shortlist in local storage.
- **About** — explain the idea and the design choices behind it.

The original Assignment 2 version is preserved separately in `assignment-2-standalone/` as plain HTML, CSS, and JavaScript. The React version keeps that visual language and adds component-based rendering, routing, state, and API data.

The simple Assignment 3 conversion based directly on the downloaded Fiddle layout is available at `/assignment-3`. Its implementation is in `src/Assignment3.jsx` and `src/Assignment3.css`; it uses a reusable navigation component, reusable profile-card component, `useState` for saved example profiles, and `useEffect` for persistence/logging.

## What I practiced

- React components and JSX (`NavBar`, `PersonCard`, page components)
- `useState` for the directory, loading/error state, search, filter, and saved profiles
- `useEffect` for the API request and persisting saved profiles
- `react-router-dom` for multiple pages and the `/people/:id` route
- `fetch` to retrieve users from the DISC users API
- `POST`, `PUT`, and `DELETE` requests for profile management
- Loading, empty, and error states when the API is slow or unavailable

## Run locally

```bash
npm install
npm run dev
```

The API can take a moment to wake up. If it is asleep or unavailable, Orbit keeps a small set of example profiles on screen so the rest of the interface is still usable.
