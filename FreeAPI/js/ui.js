/* ==========================================================================
   ui.js
   Pure-ish rendering functions. Nothing here makes network calls —
   it only reads/writes the DOM based on data it's given. Keeping this
   separate from api.js and main.js is the "modular files" part of the
   assignment: each file has exactly one job.
   ========================================================================== */

App.ui = (() => {
  const { $ } = App.utils;

  const els = {
    spinner: $("#loadingSpinner"),
    errorBanner: $("#errorBanner"),
    errorMessage: $("#errorMessage"),
    emptyState: $("#emptyState"),
    grid: $("#userGrid"),
    pagination: $("#pagination"),
    apiStatus: $("#apiStatus"),
  };

  function showSpinner(show) {
    els.spinner.hidden = !show;
    if (show) {
      els.errorBanner.hidden = true;
      els.emptyState.hidden = true;
    }
  }

  function showError(message) {
    els.errorMessage.textContent = message;
    els.errorBanner.hidden = false;
    els.grid.innerHTML = "";
    els.pagination.innerHTML = "";
  }

  function hideError() {
    els.errorBanner.hidden = true;
  }

  function setApiStatus(isHealthy) {
    els.apiStatus.textContent = isHealthy ? "● live" : "● unreachable";
    els.apiStatus.classList.toggle("is-live", isHealthy);
    els.apiStatus.classList.toggle("is-down", !isHealthy);
  }

  function renderUsers(users) {
    if (!users || users.length === 0) {
      els.grid.innerHTML = "";
      els.emptyState.hidden = false;
      return;
    }
    els.emptyState.hidden = true;

    const { escapeHtml } = App.utils;

    els.grid.innerHTML = users
      .map(
        (u) => `
        <article class="user-card">
          <img src="${u.image}" alt="${escapeHtml(u.firstName)} ${escapeHtml(u.lastName)}" loading="lazy" />
          <div>
            <h3 class="user-card__name">${escapeHtml(u.firstName)} ${escapeHtml(u.lastName)}</h3>
            <p class="user-card__meta">${escapeHtml(u.email)}</p>
            <p class="user-card__meta">${escapeHtml(u.company?.name || "Independent")} · ${escapeHtml(u.address?.city || "")}</p>
            <span class="user-card__tag">${escapeHtml(u.gender || "n/a")}</span>
          </div>
        </article>`
      )
      .join("");
  }

  /**
   * Renders page number buttons. onPageClick is a callback supplied by
   * main.js so this module never needs to know how pagination state
   * is actually managed.
   */
  function renderPagination(currentPage, totalPages, onPageClick) {
    if (totalPages <= 1) {
      els.pagination.innerHTML = "";
      return;
    }

    const buttons = [];

    buttons.push(
      `<button class="page-btn" data-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""}>‹</button>`
    );

    const windowSize = 2;
    for (let p = 1; p <= totalPages; p++) {
      const withinWindow = Math.abs(p - currentPage) <= windowSize;
      const isEdge = p === 1 || p === totalPages;
      if (withinWindow || isEdge) {
        buttons.push(
          `<button class="page-btn ${p === currentPage ? "is-active" : ""}" data-page="${p}">${p}</button>`
        );
      } else if (buttons[buttons.length - 1] !== "<span class='page-btn' style='border:none'>…</span>") {
        buttons.push(`<span class="page-btn" style="border:none;cursor:default">…</span>`);
      }
    }

    buttons.push(
      `<button class="page-btn" data-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""}>›</button>`
    );

    els.pagination.innerHTML = buttons.join("");

    els.pagination.querySelectorAll("button[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => onPageClick(Number(btn.dataset.page)));
    });
  }

  return { showSpinner, showError, hideError, setApiStatus, renderUsers, renderPagination };
})();
