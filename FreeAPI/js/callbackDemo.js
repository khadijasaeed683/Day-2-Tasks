/* ==========================================================================
   callbackDemo.js
   TOPICS: Synchronous vs Asynchronous, Callbacks, Callback Hell

   This file is NOT part of the main app flow — it's a self-contained,
   educational side-demo. Open the browser console and reload the page
   to see all three styles solve the *same* problem (load a user, then
   their posts, then their comments) so you can compare them directly.
   ========================================================================== */

(() => {
  /* ------------------------------------------------------------------
     SYNCHRONOUS vs ASYNCHRONOUS (baseline)
  ------------------------------------------------------------------ */
  function syncExample() {
    console.log("--- Synchronous demo ---");
    console.log("1: runs first");
    console.log("2: runs second");
    console.log("3: runs third");
    // Every line blocks the next line until it finishes. Fine for fast,
    // local work, but a network call here would freeze the whole page.
  }

  function asyncExample() {
    console.log("--- Asynchronous demo ---");
    console.log("1: runs first");
    setTimeout(() => console.log("3: runs LAST, after a 1s delay"), 1000);
    console.log("2: runs second (does NOT wait for the timer)");
    // Notice the logged order: 1, 2, 3 — the timer callback is deferred
    // to the event loop instead of blocking execution.
  }

  /* ------------------------------------------------------------------
     CALLBACKS + CALLBACK HELL
     Simulated async work using setTimeout + a (err, data) style
     callback, the classic Node.js pattern. Nesting three of these to
     run them in sequence produces the dreaded "pyramid of doom".
  ------------------------------------------------------------------ */
  function getUser(id, callback) {
    setTimeout(() => callback(null, { id, name: "Demo User" }), 300);
  }
  function getPosts(userId, callback) {
    setTimeout(() => callback(null, [{ id: 1, title: "First post" }]), 300);
  }
  function getComments(postId, callback) {
    setTimeout(() => callback(null, [{ id: 1, text: "Nice post!" }]), 300);
  }

  function callbackHellExample() {
    console.log("--- Callback hell demo ---");
    getUser(1, (err, user) => {
      if (err) return console.error(err);
      getPosts(user.id, (err, posts) => {
        if (err) return console.error(err);
        getComments(posts[0].id, (err, comments) => {
          if (err) return console.error(err);
          // Three levels deep already, and growing rightward with every
          // step — this is what "callback hell" looks like in practice.
          console.log("Callback result:", { user, posts, comments });
        });
      });
    });
  }

  /* ------------------------------------------------------------------
     THE SAME WORKFLOW, REFACTORED WITH PROMISES (flat, chained)
  ------------------------------------------------------------------ */
  function getUserP(id) {
    return new Promise((resolve) => {
      setTimeout(() => resolve({ id, name: "Demo User" }), 300);
    });
  }
  function getPostsP(userId) {
    return new Promise((resolve) => {
      setTimeout(() => resolve([{ id: 1, title: "First post" }]), 300);
    });
  }
  function getCommentsP(postId) {
    return new Promise((resolve) => {
      setTimeout(() => resolve([{ id: 1, text: "Nice post!" }]), 300);
    });
  }

  function promiseChainExample() {
    console.log("--- Promise chaining demo (flat, no pyramid) ---");
    let userRef;
    getUserP(1)
      .then((user) => {
        userRef = user;
        return getPostsP(user.id);
      })
      .then((posts) => getCommentsP(posts[0].id))
      .then((comments) => console.log("Promise chain result:", { user: userRef, comments }))
      .catch((err) => console.error(err));
  }

  /* ------------------------------------------------------------------
     THE SAME WORKFLOW AGAIN, WITH ASYNC/AWAIT (reads like sync code)
  ------------------------------------------------------------------ */
  async function asyncAwaitExample() {
    console.log("--- async/await demo (most readable) ---");
    try {
      const user = await getUserP(1);
      const posts = await getPostsP(user.id);
      const comments = await getCommentsP(posts[0].id);
      console.log("async/await result:", { user, comments });
    } catch (err) {
      console.error(err);
    }
  }

  // Run every demo once, in order, purely for console inspection.
  syncExample();
  asyncExample();
  callbackHellExample();
  promiseChainExample();
  asyncAwaitExample();
})();
