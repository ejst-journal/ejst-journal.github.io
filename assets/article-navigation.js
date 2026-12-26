/* EJST article footer navigation — shared, automatic version
   Keep the article HTML's existing .article-bottom-nav and script include.
   Generates the established Volume 5-style footer: Explore this issue + contents + Previous/Next.
   Reads ../data/articles.json; no per-article script edits are needed.
*/
(function () {
  "use strict";

  function cleanSlug(value) {
    return String(value || "").split("/").pop().replace(/\.html?$/i, "");
  }
  function sortArticles(a, b) {
    return (Number(a.year || 0) - Number(b.year || 0)) ||
      (Number(a.volume || 0) - Number(b.volume || 0)) ||
      (Number(a.issue || 0) - Number(b.issue || 0)) ||
      (Number(a.order || 0) - Number(b.order || 0)) ||
      (Number(a.start_page || a.page_start || 0) - Number(b.start_page || b.page_start || 0));
  }
  function makeLink(text, href, className) {
    var a = document.createElement("a");
    a.className = className;
    a.href = href;
    a.textContent = text;
    return a;
  }
  function makeText(text, className) {
    var span = document.createElement("span");
    span.className = className || "article-nav-empty";
    span.textContent = text;
    return span;
  }
  function getIssueHref(nav, article) {
    var explicit = nav.getAttribute("data-issue-url");
    if (explicit) return explicit;
    var returnLink = document.querySelector(".article-return, .article-back-top");
    if (returnLink && returnLink.href) return returnLink.href;
    return "../issues/volume-" + article.volume + "-issue-" + article.issue + ".html";
  }
  function render(nav, article, list, currentSlug) {
    var index = list.findIndex(function (a) { return cleanSlug(a.slug) === currentSlug; });
    if (index < 0) return false;

    nav.replaceChildren();
    nav.setAttribute("aria-label", "Issue contents and article navigation");
    nav.style.display = "flex";
    nav.style.alignItems = "center";
    nav.style.justifyContent = "flex-start";
    nav.style.gap = "1rem";
    nav.style.flexWrap = "wrap";

    nav.appendChild(makeText("Explore this issue:", "article-nav-label"));
    nav.appendChild(makeLink(
      "Volume " + article.volume + " · Issue " + article.issue + " contents,
      getIssueHref(nav, article), "article-nav-issue"
    ));
    if (index > 0) {
      nav.appendChild(makeLink("Previous article", cleanSlug(list[index - 1].slug) + ".html", "article-nav-prev"));
    } else {
      nav.appendChild(makeText("First article in this issue", "article-nav-empty"));
    }
    if (index < list.length - 1) {
      nav.appendChild(makeLink("Next article", cleanSlug(list[index + 1].slug) + ".html", "article-nav-next"));
    } else {
      nav.appendChild(makeText("Last article in this issue", "article-nav-empty"));
    }
    return true;
  }

  function start() {
    var nav = document.querySelector(".article-bottom-nav");
    if (!nav) return;
    var currentSlug = cleanSlug(location.pathname);
    fetch("../data/articles.json")
      .then(function (response) {
        if (!response.ok) throw new Error("Could not load ../data/articles.json (" + response.status + ")");
        return response.json();
      })
      .then(function (data) {
        if (!Array.isArray(data)) throw new Error("articles.json is not an array");
        var current = data.find(function (a) { return cleanSlug(a.slug) === currentSlug; });
        if (!current) throw new Error("Current article slug not found in articles.json: " + currentSlug);
        var list = data.filter(function (a) {
          return Number(a.year) === Number(current.year) &&
            Number(a.volume) === Number(current.volume) &&
            Number(a.issue) === Number(current.issue);
        }).slice().sort(sortArticles);
        if (!render(nav, current, list, currentSlug)) throw new Error("Current article is not in its issue list");
      })
      .catch(function (error) {
        console.error("EJST article footer navigation failed:", error);
        /* Keep the footer visible even if the metadata request fails. */
        nav.replaceChildren();
        nav.style.display = "flex";
        nav.style.alignItems = "center";
        nav.style.justifyContent = "flex-start";
        nav.style.gap = "1rem";
        nav.style.flexWrap = "wrap";
        nav.appendChild(makeText("Explore this issue:", "article-nav-label"));
        var issueLink = document.querySelector(".article-return, .article-back-top");
        if (issueLink) nav.appendChild(makeLink(issueLink.textContent.trim(), issueLink.href, "article-nav-issue"));
      });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();