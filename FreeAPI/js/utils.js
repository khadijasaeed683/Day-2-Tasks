/* ==========================================================================
   utils.js
   Small, dependency-free helpers shared across the app.
   Everything hangs off a single global "App" namespace so we avoid
   polluting the global scope with many loose variables (a simple,
   script-tag-friendly stand-in for ES modules).
   ========================================================================== */

const App = {}; // shared namespace, extended by every other file

App.utils = {
  /**
   * DEBOUNCE
   * Used by the search box so we don't fire a network request on every
   * single keystroke. Instead we wait until the user pauses typing.
   * (Not one of the "core" async topics by name, but it directly supports
   * the asynchronous search workflow, so it's worth calling out.)
   */
  debounce(fn, delay = 350) {
    let timerId;
    return (...args) => {
      clearTimeout(timerId);
      timerId = setTimeout(() => fn(...args), delay);
    };
  },

  /** Tiny querySelector shortcut to keep ui.js readable. */
  $(selector) {
    return document.querySelector(selector);
  },

  /** Escapes user input before it's dropped into innerHTML, for safety. */
  escapeHtml(str = "") {
    return str.replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c]));
  },
};
