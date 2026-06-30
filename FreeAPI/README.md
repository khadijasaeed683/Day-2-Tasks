# User Explorer — Async JavaScript Assignment

A small, dependency-free frontend app that consumes the free [DummyJSON
Users API](https://dummyjson.com/docs/users) and demonstrates every async
JS topic on the assignment list.

## How to run it

No build tools or installs required.

**Option 1 — just open it**
Double-click `index.html`. It works directly in the browser since all
requests go to a public HTTPS API.

**Option 2 — local server (recommended, avoids any browser file:// quirks)**
```bash
cd user-explorer
python3 -m http.server 5500
```
Then open `http://localhost:5500` in your browser.

**Option 3 — VS Code**
Install the "Live Server" extension, right-click `index.html`, choose
"Open with Live Server".

Open the browser DevTools console too — `callbackDemo.js` logs a
side-by-side comparison of callbacks vs. promises vs. async/await on
page load.

## Project structure

```
user-explorer/
├── index.html          markup + spinner/error/empty states
├── css/
│   └── style.css        navy/cyan themed, responsive styling
├── js/
│   ├── utils.js          debounce, $ selector helper, HTML escaping
│   ├── api.js             ALL network/Promise logic lives here
│   ├── callbackDemo.js    educational console-only demo (not used by the UI)
│   ├── ui.js              DOM rendering only, no network calls
│   └── main.js            app state + event wiring (the "controller")
└── README.md
```

Each file has one job, so it's easy to find where a topic is used.

## Where each topic lives

| Topic | File | What to look at |
|---|---|---|
| Synchronous vs Asynchronous | `callbackDemo.js` | `syncExample()` / `asyncExample()` |
| Callbacks | `callbackDemo.js` | `getUser`, `getPosts`, `getComments` (err-first callback style) |
| Callback Hell | `callbackDemo.js` | `callbackHellExample()` — three nested callbacks |
| Promises | `api.js` | `withTimeout()` builds a `new Promise(...)` |
| Promise chaining | `api.js` | `fetchJsonWithPromiseChain()` — `.then().then().catch()` |
| `Promise.all()` | `api.js` | `bootstrap()` — fetches first page + health check in parallel |
| `Promise.race()` | `api.js` | `withTimeout()` — races the fetch against a timeout timer |
| `Promise.allSettled()` | `api.js` | `prefetchPages()` — warms neighbouring pages, tolerating failures |
| async/await | `api.js`, `main.js` | `fetchUsers()`, `loadUsers()`, `init()` |

## Assignment features

- **Fetch users** — `App.api.fetchUsers()` in `api.js`, called from `main.js`.
- **Loading spinner** — `#loadingSpinner` toggled by `App.ui.showSpinner()`
  around every fetch, including a `finally` block so it always clears.
- **Error handling** — try/catch in `loadUsers()`/`init()`, surfaced via
  an in-page error banner with a Retry button (not just `console.error`).
- **Pagination** — numbered page buttons in `App.ui.renderPagination()`,
  driven by `total`/`limit`/`skip` from the API response.
- **Search** — debounced text input, hits `/users/search?q=`.
- **Filter** — gender dropdown, hits `/users/filter?key=gender&value=`.

## Notes

- API used: `https://dummyjson.com` — free, no API key, CORS-enabled.
- The "API status" pill in the header reflects the health check from
  `Promise.all()` in `bootstrap()` (live / unreachable).
- All user-generated/search text is HTML-escaped before being inserted
  into the DOM (`App.utils.escapeHtml`) to avoid XSS via innerHTML.
