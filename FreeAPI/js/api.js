/* ==========================================================================
   api.js
   All network access lives here. This file is the heart of the
   "Asynchronous JavaScript" topics required by the assignment.
   ========================================================================== */

App.api = (() => {
  const BASE_URL = "https://dummyjson.com";

  /* ------------------------------------------------------------------
     TOPIC: PROMISES + PROMISE CHAINING
     fetch() itself returns a Promise. Below we chain .then() calls:
     1st .then -> check response.ok / parse JSON (another Promise)
     2nd .then -> hand back the parsed data
     .catch    -> any rejection in the whole chain lands here
     This is the "raw promise" style, kept for one function so you can
     compare it directly against the async/await style used elsewhere.
  ------------------------------------------------------------------ */
  function fetchJsonWithPromiseChain(url) {
    return fetch(url)
      .then((response) => {
        if (!response.ok) {
          // Throwing inside .then() rejects the chain, just like a
          // rejected Promise would — caught further down by .catch()
          throw new Error(`Request failed with status ${response.status}`);
        }
        return response.json(); // returns a new Promise, chained automatically
      })
      .then((data) => data)
      .catch((err) => {
        // Re-throw so the caller (which uses async/await) can also
        // handle it with its own try/catch — chains and async/await
        // interoperate freely because both are built on Promises.
        throw err;
      });
  }

  /* ------------------------------------------------------------------
     TOPIC: PROMISE.RACE
     We race the real network request against a timer. Whichever
     settles first "wins". This gives us a clean request timeout
     without needing AbortController.
  ------------------------------------------------------------------ */
  function withTimeout(promise, ms = 8000) {
    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Request timed out. Check your connection.")), ms)
    );
    return Promise.race([promise, timeout]);
  }

  /* ------------------------------------------------------------------
     TOPIC: ASYNC/AWAIT
     This is the main function the UI calls. It reads top-to-bottom
     like synchronous code (no .then() nesting) but every "await"
     pauses execution until the underlying Promise settles.
     TOPIC: ERROR HANDLING -> try/catch wraps the whole flow.
  ------------------------------------------------------------------ */
  async function fetchUsers({ limit = 12, skip = 0, search = "", gender = "" } = {}) {
    try {
      let url;

      if (search.trim()) {
        // Search endpoint
        url = `${BASE_URL}/users/search?q=${encodeURIComponent(search.trim())}&limit=${limit}&skip=${skip}`;
      } else if (gender) {
        // Filter endpoint (key/value filter supported by DummyJSON)
        url = `${BASE_URL}/users/filter?key=gender&value=${gender}&limit=${limit}&skip=${skip}`;
      } else {
        url = `${BASE_URL}/users?limit=${limit}&skip=${skip}`;
      }

      // "await" pauses here until the timeout-race resolves or rejects.
      const data = await withTimeout(fetchJsonWithPromiseChain(url));
      return data; // { users: [...], total, skip, limit }
    } catch (error) {
      // Centralized error handling for every caller of fetchUsers().
      console.error("[App.api.fetchUsers] failed:", error.message);
      throw error;
    }
  }

  /* ------------------------------------------------------------------
     TOPIC: PROMISE.ALL
     On first load we want two independent things at once:
     1) the first page of users
     2) the full list (used only to verify the API is healthy / "live")
     Promise.all runs both requests in parallel and waits for BOTH to
     succeed. If either rejects, the whole thing rejects immediately.
  ------------------------------------------------------------------ */
  async function bootstrap() {
    const [usersPage, healthCheck] = await Promise.all([
      fetchUsers({ limit: 12, skip: 0 }),
      fetchJsonWithPromiseChain(`${BASE_URL}/users?limit=1`),
    ]);
    return { usersPage, isHealthy: Boolean(healthCheck) };
  }

  /* ------------------------------------------------------------------
     TOPIC: PROMISE.ALLSETTLED
     Demonstrates fetching multiple pages "speculatively" (e.g. to
     warm a cache) where we don't want one failed page to cancel the
     others. allSettled always resolves, giving status: "fulfilled" or
     "rejected" per request, so partial failures don't break the UI.
     (Wired to the console for inspection; safe even if a page 404s.)
  ------------------------------------------------------------------ */
  async function prefetchPages(currentSkip, limit, totalPages, currentPage) {
    const neighbours = [currentPage - 1, currentPage + 1]
      .filter((p) => p >= 1 && p <= totalPages)
      .map((p) => fetchUsers({ limit, skip: (p - 1) * limit }));

    const results = await Promise.allSettled(neighbours);
    const ok = results.filter((r) => r.status === "fulfilled").length;
    console.log(`[App.api.prefetchPages] warmed ${ok}/${results.length} neighbouring pages`);
    return results;
  }

  return { fetchUsers, bootstrap, prefetchPages };
})();
