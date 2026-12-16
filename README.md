# Orbit

Orbit is a social connections website for Northwestern students where they can create a profile and find other people who have similar interests, majors, or activities.

This is the React frontend for my DISC assignments. I built the first version from the Orbit design and then added multiple pages, routing, API requests, and Supabase login.

## What the website includes

- A home page explaining the Orbit idea
- A Discover page with student profiles
- Search and interest filters
- A page for creating a profile
- Individual profile pages
- Edit and delete profile options
- The ability to save profiles in the browser
- A login and account creation page
- An About page

The Discover page gets its profile data from the Orbit backend API instead of only using hard-coded information.

## How I built it

I used React components for the navigation bar, profile cards, forms, and separate pages. I used React state for things like the search box, filters, saved profiles, loading messages, and error messages.

I used `react-router-dom` to move between pages without reloading the whole website. Profile pages use the profile ID in the URL so that each person can have their own page.

For the API connection, the frontend uses `fetch` to request profile data and to create, edit, and delete profiles. Supabase is used for login. The user needs to log in before the Discover page requests the protected profile directory.

## Main pages

```text
/              Home page
/discover      Student directory
/login         Supabase login and account creation
/create        Create a profile
/people/:id    View one profile
/saved         Saved profiles
/about         About the project
```

The earlier Assignment 3 practice page is still available at `/assignment-3`.

## Running the frontend locally

Install the packages first:

```bash
npm install
```

Create a `.env` file in the frontend folder. It should contain values similar to:

```env
VITE_API_URL=http://localhost:3000/users
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-key
```

The publishable key is safe for the frontend. The backend secret key should never be placed in this file.

Start the frontend with:

```bash
npm run dev
```

The website normally opens at:

```text
http://localhost:5173
```

The backend API needs to be running separately for the directory and profile forms to work.

## What I learned

These assignments helped me get more comfortable with React. I practiced breaking a page into components, passing information between components, handling forms, and using state to update the page when something changes.

I also learned how routing works in a React app and how a frontend can communicate with a backend API. Adding Supabase login helped me understand why some API requests should only work after a user has logged in.

## Challenges

One challenge was connecting the frontend to the backend while keeping the API URL in an environment file. I also had to handle loading and error messages because the backend may take a moment to respond.

I also had to make sure that saved profiles stayed in the browser after moving between pages. I used local storage for this because saved profiles are meant to be private to the current browser.

## Assignments 3–7

The frontend work for Assignments 3–7 is kept in this repository.

Assignments 3 and 4 added the React interface, components, routes, and API fetching.

Assignment 5 connected the profile pages and forms to the Orbit users API.

Assignment 6 added Supabase login and protected profile loading.

Assignment 7 was used to check the final frontend and backend integration and keep the work together in the main branches.
