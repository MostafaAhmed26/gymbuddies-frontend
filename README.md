# GymBuddies Frontend

This is the frontend part of GymBuddies, a small social app where members can post a gym session and find someone to train with. Others hype it, leave comments and requests to join, and the host can accept or decline those requests.

It consists of HTML, CSS and JavaScript without any external libraries. All connections to the backend are made via fetch with `credentials: "include"`, so that a `jwt` cookie that is set by the backend in response to the initial login request is attached to every other request automatically.

## Pages

- `index.html` and `script.js`: the home page, listing sessions
- `login.html`, `login.js`, `signup.html`, `signup.js`: logging in and signing up
- `home.html`: viewing your account information, switching the theme, logging out
- `create.html` and `create.js`: posting a new session
- `post.html` and `post.js`: one session with hype, comments and join requests, editing and deleting
- `admin.html` and `admin.js`: list of users (admins only)
- `config.js`: API address, `esc()` function and theme loading, used on every page
- `style.css`: styles, including light and dark theme

## Running it
1. First start the backend. In its `.env` file set `HOSTNAME=127.0.0.1` and start `node server.js`. It will announce itself as running at http://127.0.0.1:5000.
2. Open this folder in VS Code and press Go Live (Live Server extension).
3. Visit http://127.0.0.1:5500/index.html. Use 127.0.0.1 instead of localhost since the backend only accepts that origin for CORS and cookie.

Test accounts from the backend seed data:

- admin@gymbuddies.test with password Admin#2026
- sara@gymbuddies.test, omar@gymbuddies.test and mona@gymbuddies.test with password User#2026

## What each page does

First it loads `config.js`. Its API URL contains the same host name as the page, thus the browser attaches `jwt` cookie to all requests sent to the backend.

Any text loaded from the database goes through `esc()` function before being used in `innerHTML`, hence a comment or a title with any HTML code will be displayed as text, not code.

Session page does not get the id from the URL. Instead when you click View session, the frontend requests `GET /posts/:id`, which stores the `lastViewedPost` cookie, then `post.html` requests `GET /posts/last-viewed` to know which session to show.

Theme is saved by the backend in the `theme` cookie (`PUT /preferences`). `config.js` reads it

## Pages behavior

Every page starts with loading of `config.js`. The API address uses the same domain name as the page, so the browser sends the `jwt` cookie to the backend.

Text that was taken from the database is filtered with `esc()` before being used as an argument for `innerHTML`, so any comment or title that contains HTML is shown as text, and not as code.

The session page does not get its id from the URL. When one clicks on "View session" link, the frontend requests `GET /posts/:id`, which sets the `lastViewedPost` cookie, and then `post.html` requests `GET /posts/last-viewed` which session to display.

Theme preference is saved by the backend in a `theme` cookie (`PUT /preferences`). `config.js` gets it on every page via `GET /preferences` request and either adds or removes the `dark` class to/from the `body` element depending on the content of the cookie.

Animations are done according to the principles described in Lecture 11: hover transitions for buttons and cards, keyframe-based spinner during data loading, `element.animate()` flash effect for the hype button and a `prefers-reduced-motion` media query to disable animations for users that set their OS to prefer reduced motion.