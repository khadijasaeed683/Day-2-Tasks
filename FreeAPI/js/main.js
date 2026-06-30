/* ==========================================================================
   main.js
   App "controller": owns state, wires up event listeners, and calls
   into App.api (data) + App.ui (rendering). This is the only file that
   knows about both of the others — api.js and ui.js never talk to
   each other directly.
   ========================================================================== */

(() => {
  const { $, debounce } = App.utils;

  // ---- Central, mutable app state ----
  const state = {
    page: 1,
    limit: 12,
    total: 0,
    search: "",
    gender: "",
  };

  const dom = {
    searchInput: $("#searchInput"),
    genderFilter: $("#genderFilter"),
    pageSize: $("#pageSize"),
    refreshBtn: $("#refreshBtn"),
    retryBtn: $("#retryBtn"),
  };

  function totalPages() {
    return Math.max(1, Math.ceil(state.total / state.limit));
  }

  /* ------------------------------------------------------------------
     CORE LOAD FUNCTION
     Every user-triggered action (search, filter, page change, retry)
     funnels through here. async/await + try/catch handles the request
     lifecycle: spinner on -> fetch -> render OR show error -> spinner off.
  ------------------------------------------------------------------ */
  async function loadUsers() {
    App.ui.hideError();
    App.ui.showSpinner(true); // TOPIC: loading state for the async request

    try {
      const skip = (state.page - 1) * state.limit;
      const data = await App.api.fetchUsers({
        limit: state.limit,
        skip,
        search: state.search,
        gender: state.gender,
      });

      state.total = data.total ?? data.users.length;
      App.ui.renderUsers(data.users);
      App.ui.renderPagination(state.page, totalPages(), goToPage);
      App.ui.setApiStatus(true);

      // Fire-and-forget background warm-up using Promise.allSettled —
      // we don't await it because the current page is already rendered;
      // this just makes adjacent pages feel instant later.
      App.api.prefetchPages(skip, state.limit, totalPages(), state.page);
    } catch (error) {
      // TOPIC: error handling — surfaced to the user, not just the console
      App.ui.showError(error.message || "Something went wrong while loading users.");
      App.ui.setApiStatus(false);
    } finally {
      App.ui.showSpinner(false);
    }
  }

  function goToPage(page) {
    state.page = page;
    loadUsers();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ------------------------------------------------------------------
     EVENT WIRING
  ------------------------------------------------------------------ */

  // Debounced search: waits for the user to stop typing before calling
  // the API, so we don't spam requests on every keystroke.
  dom.searchInput.addEventListener(
    "input",
    debounce((e) => {
      state.search = e.target.value;
      state.page = 1;
      loadUsers();
    }, 400)
  );

  dom.genderFilter.addEventListener("change", (e) => {
    state.gender = e.target.value;
    state.page = 1;
    loadUsers();
  });

  dom.pageSize.addEventListener("change", (e) => {
    state.limit = Number(e.target.value);
    state.page = 1;
    loadUsers();
  });

  dom.refreshBtn.addEventListener("click", loadUsers);
  dom.retryBtn.addEventListener("click", loadUsers);

  /* ------------------------------------------------------------------
     INITIAL BOOTSTRAP
     Uses Promise.all (inside App.api.bootstrap) to fetch the first
     page of users and a health-check in parallel.
  ------------------------------------------------------------------ */
  async function init() {
    App.ui.showSpinner(true);
    try {
      const { usersPage, isHealthy } = await App.api.bootstrap();
      state.total = usersPage.total ?? usersPage.users.length;
      App.ui.renderUsers(usersPage.users);
      App.ui.renderPagination(state.page, totalPages(), goToPage);
      App.ui.setApiStatus(isHealthy);
    } catch (error) {
      App.ui.showError(error.message || "Could not reach the API.");
      App.ui.setApiStatus(false);
    } finally {
      App.ui.showSpinner(false);
    }
  }

  init();
})();
