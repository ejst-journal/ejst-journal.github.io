(function () {
  "use strict";
  function articleSort(a, b) {
    return (a.year - b.year) || (a.volume - b.volume) || (a.issue - b.issue) || (a.order - b.order);
  }
  function makeLink(label, article, className) {
    var a = document.createElement("a");
    a.className = className || "article-nav-link";
    a.href = article.slug + ".html";
    a.textContent = label + ": " + article.title;
    return a;
  }
  fetch("../data/articles.json")
    .then(function (response) { if (!response.ok) throw new Error("Unable to load article archive"); return response.json(); })
    .then(function (articles) {
      articles.sort(articleSort);
      var currentSlug = location.pathname.split("/").pop().replace(/\.html$/, "");
      var index = articles.findIndex(function (article) { return article.slug === currentSlug; });
      var nav = document.querySelector(".article-bottom-nav");
      if (!nav || index < 0) return;
      nav.textContent = ""; nav.setAttribute("aria-label", "Previous and next articles");
      nav.style.display = "flex"; nav.style.justifyContent = "space-between"; nav.style.gap = "1rem"; nav.style.flexWrap = "wrap";
      if (index > 0) nav.appendChild(makeLink("Previous article", articles[index - 1], "article-nav-prev"));
      else { var start = document.createElement("span"); start.className = "article-nav-empty"; start.textContent = "First article in archive"; nav.appendChild(start); }
      if (index < articles.length - 1) nav.appendChild(makeLink("Next article", articles[index + 1], "article-nav-next"));
      else { var end = document.createElement("span"); end.className = "article-nav-empty"; end.textContent = "Latest article in archive"; nav.appendChild(end); }
    })
    .catch(function (error) { console.error("EJST article navigation:", error); });
})();
