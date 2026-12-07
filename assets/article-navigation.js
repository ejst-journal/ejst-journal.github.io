/*
 * EJST automatic Previous / Next navigation
 * Loads article order from data/articles.json.
 * Article pages must contain:
 * <nav class="article-bottom-nav" data-issue-url="../issues/issue-page.html"></nav>
 */
(() => {
  "use strict";

  const nav = document.querySelector(".article-bottom-nav");
  if (!nav) return;

  const currentSlug = window.location.pathname
    .split("/")
    .pop()
    .replace(/\.html$/i, "");

  const issueUrl = nav.dataset.issueUrl || "";
  const dataUrl = new URL("../data/articles.json", window.location.href);

  fetch(dataUrl.toString(), { cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error("Could not load articles.json");
      return response.json();
    })
    .then((articles) => {
      if (!Array.isArray(articles)) throw new Error("Invalid articles.json");

      const current = articles.find((item) => item.slug === currentSlug);
      if (!current) return;

      const issueArticles = articles
        .filter((item) =>
          Number(item.year) === Number(current.year) &&
          Number(item.volume) === Number(current.volume) &&
          Number(item.issue) === Number(current.issue)
        )
        .sort((a, b) => Number(a.order) - Number(b.order));

      const index = issueArticles.findIndex((item) => item.slug === currentSlug);
      if (index < 0) return;

      const fragment = document.createDocumentFragment();

      const heading = document.createElement("strong");
      heading.textContent = "Explore this issue:";
      fragment.appendChild(heading);

      if (issueUrl) {
        const contents = document.createElement("a");
        contents.href = issueUrl;
        contents.textContent = `Volume ${current.volume} · Issue ${current.issue} contents`;
        fragment.appendChild(contents);
      }

      const previous = issueArticles[index - 1];
      if (previous) {
        const link = document.createElement("a");
        link.href = `./${previous.slug}.html`;
        link.textContent = "Previous article";
        fragment.appendChild(link);
      }

      const next = issueArticles[index + 1];
      if (next) {
        const link = document.createElement("a");
        link.href = `./${next.slug}.html`;
        link.textContent = "Next article";
        fragment.appendChild(link);
      }

      nav.replaceChildren(fragment);
    })
    .catch((error) => {
      // Keep the article readable if the navigation data cannot be loaded.
      console.warn("EJST article navigation:", error);
    });
})();
