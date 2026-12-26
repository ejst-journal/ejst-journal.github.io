/* EJST article footer navigation
 * Automatically builds issue contents, volume/archive return, and Previous/Next
 * links for every article page that includes .article-bottom-nav and this file.
 * Reads article metadata from ../data/articles.json; no per-article edits needed.
 */
(function () {
  "use strict";

  function sortArticles(a, b) {
    return (Number(a.order || 0) - Number(b.order || 0)) ||
      (Number(a.start_page || 0) - Number(b.start_page || 0)) ||
      String(a.slug || "").localeCompare(String(b.slug || ""));
  }

  function addLink(nav, text, href, className) {
    if (!href) return;
    var link = document.createElement("a");
    link.className = className || "article-nav-link";
    link.href = href;
    link.textContent = text;
    nav.appendChild(link);
  }

  function addBoundaryText(nav, text) {
    var span = document.createElement("span");
    span.className = "article-nav-empty";
    span.textContent = text;
    nav.appendChild(span);
  }

  function getIssueUrl(nav, article) {
    var explicit = nav.getAttribute("data-issue-url");
    if (explicit) return explicit;
    return "../issues/volume-" + article.volume + "-issue-" + article.issue + ".html";
  }

  // Look for a volume-level archive link in the issue page itself. If the
  // issue page has no such link, the EJST archive home is a safe fallback.
  function getVolumeUrl(issueUrl, volume) {
    return fetch(issueUrl)
      .then(function (response) {
        if (!response.ok) throw new Error("Issue page unavailable");
        return response.text();
      })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, "text/html");
        var links = Array.prototype.slice.call(doc.querySelectorAll("a[href]"));
        var match = links.find(function (link) {
          var text = (link.textContent || "").trim();
          var href = link.getAttribute("href") || "";
          return new RegExp("\\bVolume\\s*" + volume + "\\b", "i").test(text) &&
            !new RegExp("Issue\\s*\\d+", "i").test(text) &&
            href.indexOf("#") !== 0;
        });
        if (match) return new URL(match.getAttribute("href"), new URL(issueUrl, location.href)).href;
        return "../index.html";
      })
      .catch(function () { return "../index.html"; });
  }

  fetch("../data/articles.json")
    .then(function (response) {
      if (!response.ok) throw new Error("Unable to load EJST article metadata");
      return response.json();
    })
    .then(function (articles) {
      if (!Array.isArray(articles)) throw new Error("Article metadata is not an array");
      articles.sort(function (a, b) {
        return (Number(a.year || 0) - Number(b.year || 0)) ||
          (Number(a.volume || 0) - Number(b.volume || 0)) ||
          (Number(a.issue || 0) - Number(b.issue || 0)) || sortArticles(a, b);
      });

      var currentSlug = location.pathname.split("/").pop().replace(/\.html?$/i, "");
      var current = articles.find(function (article) { return article.slug === currentSlug; });
      var nav = document.querySelector(".article-bottom-nav");
      if (!nav || !current) return;

      var issueArticles = articles.filter(function (article) {
        return Number(article.year) === Number(current.year) &&
          Number(article.volume) === Number(current.volume) &&
          Number(article.issue) === Number(current.issue);
      }).sort(sortArticles);
      var issueIndex = issueArticles.findIndex(function (article) { return article.slug === currentSlug; });
      var issueUrl = getIssueUrl(nav, current);

      nav.textContent = "";
      nav.setAttribute("aria-label", "Issue contents, volume archive, and previous/next article navigation");
      nav.style.display = "flex";
      nav.style.alignItems = "center";
      nav.style.justifyContent = "space-between";
      nav.style.gap = "1rem";
      nav.style.flexWrap = "wrap";

      addLink(nav, "Volume " + current.volume + " · Issue " + current.issue + " contents", issueUrl, "article-nav-issue");
      addLink(nav, "Back to Volume " + current.volume, "../index.html", "article-nav-volume");

      if (issueIndex > 0) {
        addLink(nav, "Previous article", issueArticles[issueIndex - 1].slug + ".html", "article-nav-prev");
      } else {
        addBoundaryText(nav, "First article in this issue");
      }

      if (issueIndex >= 0 && issueIndex < issueArticles.length - 1) {
        addLink(nav, "Next article", issueArticles[issueIndex + 1].slug + ".html", "article-nav-next");
      } else {
        addBoundaryText(nav, "Last article in this issue");
      }

      getVolumeUrl(issueUrl, current.volume).then(function (volumeUrl) {
        var volumeLink = nav.querySelector(".article-nav-volume");
        if (volumeLink) volumeLink.href = volumeUrl;
      });
    })
    .catch(function (error) { console.error("EJST article navigation:", error); });
})();
