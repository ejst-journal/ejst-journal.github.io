/* EJST article footer navigation
 * Creates the same compact footer used by the established EJST article pages:
 * "Explore this issue:" + issue contents + Previous article + Next article.
 * Article order and neighbors are read automatically from ../data/articles.json.
 * Each article page needs this empty nav and one script reference:
 * <nav class="article-bottom-nav" data-issue-url="../issues/volume-X-issue-Y.html"></nav>
 * <script src="../assets/article-navigation.js" defer></script>
 */
(function () {
  "use strict";

  function orderArticles(a, b) {
    return (Number(a.order || 0) - Number(b.order || 0)) ||
      (Number(a.start_page || a.page_start || 0) - Number(b.start_page || b.page_start || 0)) ||
      String(a.slug || "").localeCompare(String(b.slug || ""));
  }

  function addLink(nav, text, href, className) {
    if (!href) return;
    var link = document.createElement("a");
    link.className = className;
    link.href = href;
    link.textContent = text;
    nav.appendChild(link);
  }

  function issueHref(nav, article) {
    return nav.getAttribute("data-issue-url") ||
      "../issues/volume-" + article.volume + "-issue-" + article.issue + ".html";
  }

  function articleHref(slug) {
    return slug + ".html";
  }

  fetch("../data/articles.json")
    .then(function (r) {
      if (!r.ok) throw new Error("Unable to load articles.json");
      return r.json();
    })
    .then(function (data) {
      if (!Array.isArray(data)) throw new Error("articles.json must contain an array");
      var slug = location.pathname.split("/").pop().replace(/\.html?$/i, "");
      var current = data.find(function (a) { return String(a.slug || "").replace(/\.html?$/i, "") === slug; });
      var nav = document.querySelector(".article-bottom-nav");
      if (!nav || !current) return;

      var list = data.filter(function (a) {
        return Number(a.volume) === Number(current.volume) &&
          Number(a.issue) === Number(current.issue) &&
          (!current.year || !a.year || Number(a.year) === Number(current.year));
      }).sort(orderArticles);
      var i = list.findIndex(function (a) { return String(a.slug || "").replace(/\.html?$/i, "") === slug; });
      if (i < 0) return;

      nav.replaceChildren();
      nav.setAttribute("aria-label", "Issue contents and article navigation");

      var label = document.createElement("strong");
      label.textContent = "Explore this issue:";
      nav.appendChild(label);

      addLink(nav, "Volume " + current.volume + " · Issue " + current.issue + " contents,
        issueHref(nav, current), "article-nav-issue");

      if (i > 0) addLink(nav, "Previous article", articleHref(list[i - 1].slug), "article-nav-prev");
      if (i < list.length - 1) addLink(nav, "Next article", articleHref(list[i + 1].slug), "article-nav-next");
    })
    .catch(function (e) { console.error("EJST article navigation:", e); });
})();
