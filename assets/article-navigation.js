/* EJST universal article footer navigation.
   Works with the existing <nav class="article-bottom-nav" data-issue-url="...">.
   Article pages in /articles/ load this file as ../assets/article-navigation.js.
*/
(function () {
  "use strict";
  function slugOf(s) { return String(s || "").split("/").pop().replace(/\.html?$/i, ""); }
  function link(label, href) {
    var a = document.createElement("a");
    a.href = href;
    a.textContent = label;
    return a;
  }
  function text(label) {
    var s = document.createElement("span");
    s.textContent = label;
    return s;
  }
  function render(nav, article, issueArticles, currentSlug) {
    var i = issueArticles.findIndex(function (x) { return slugOf(x.slug) === currentSlug; });
    if (i < 0) throw new Error("Article not found in its issue's data list: " + currentSlug);
    nav.replaceChildren();
    nav.setAttribute("aria-label", "Issue and article navigation");
    nav.style.display = "flex";
    nav.style.alignItems = "center";
    nav.style.flexWrap = "wrap";
    nav.style.gap = "1rem";
    nav.style.justifyContent = "flex-start";

    var label = document.createElement("strong");
    label.textContent = "Explore this issue:";
    nav.appendChild(label);
    nav.appendChild(link("Volume " + article.volume + " · Issue " + article.issue + " contents",
      nav.getAttribute("data-issue-url") || "../issues/volume-" + article.volume + "-issue-" + article.issue + ".html"));
    nav.appendChild(i > 0
      ? link("Previous article", slugOf(issueArticles[i - 1].slug) + ".html")
      : text("First article in this issue"));
    nav.appendChild(i < issueArticles.length - 1
      ? link("Next article", slugOf(issueArticles[i + 1].slug) + ".html")
      : text("Last article in this issue"));
  }
  function init() {
    var nav = document.querySelector(".article-bottom-nav");
    if (!nav) return;
    var currentSlug = slugOf(window.location.pathname);
    fetch("../data/articles.json")
      .then(function (r) {
        if (!r.ok) throw new Error("articles.json HTTP " + r.status);
        return r.json();
      })
      .then(function (data) {
        if (!Array.isArray(data)) throw new Error("articles.json must contain an array");
        var current = data.find(function (x) { return slugOf(x.slug) === currentSlug; });
        if (!current) throw new Error("Current article missing from articles.json: " + currentSlug);
        var list = data.filter(function (x) {
          return Number(x.year) === Number(current.year) &&
            Number(x.volume) === Number(current.volume) &&
            Number(x.issue) === Number(current.issue);
        }).sort(function (a, b) {
          return Number(a.order || a.start_page || 0) - Number(b.order || b.start_page || 0);
        });
        render(nav, current, list, currentSlug);
      })
      .catch(function (err) {
        console.error("EJST navigation footer error:", err);
        /* Fallback: leave at least the issue-contents link visible, never a blank footer. */
        nav.replaceChildren();
        nav.style.display = "flex";
        nav.style.flexWrap = "wrap";
        nav.style.gap = "1rem";
        var label = document.createElement("strong");
        label.textContent = "Explore this issue:";
        nav.appendChild(label);
        var href = nav.getAttribute("data-issue-url");
        if (href) nav.appendChild(link("Back to issue contents", href));
      });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();