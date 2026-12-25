(function () {
  "use strict";
  const container = document.querySelector(".article-bottom-nav");
  if (!container) return;

  const issueUrl = container.dataset.issueUrl || "../issues/volume-7-issue-1.html";
  const currentSlug = window.location.pathname.split("/").pop().replace(/\.html?$/i, "");

  fetch("../articles.json")
    .then(function (response) {
      if (!response.ok) throw new Error("Could not load articles.json");
      return response.json();
    })
    .then(function (items) {
      const ordered = items.slice().sort(function (a, b) {
        return (a.year - b.year) || (a.volume - b.volume) ||
               (a.issue - b.issue) || (a.order - b.order);
      });
      const index = ordered.findIndex(function (item) {
        return item.slug === currentSlug;
      });
      if (index < 0) return;

      const nav = document.createElement("nav");
      nav.className = "article-navigation";
      nav.setAttribute("aria-label", "Previous and next article");

      if (index > 0) {
        const previous = document.createElement("a");
        previous.className = "previous-article";
        previous.href = ordered[index - 1].slug + ".html";
        previous.textContent = "← Previous Article";
        nav.appendChild(previous);
      }
      if (index < ordered.length - 1) {
        const next = document.createElement("a");
        next.className = "next-article";
        next.href = ordered[index + 1].slug + ".html";
        next.textContent = "Next Article →";
        nav.appendChild(next);
      }
      const issueLink = document.createElement("a");
      issueLink.className = "issue-contents-link";
      issueLink.href = issueUrl;
      issueLink.textContent = "Back to Issue Contents";
      nav.appendChild(issueLink);
      container.appendChild(nav);
    })
    .catch(function (error) {
      console.warn("EJST article navigation:", error);
    });
})();