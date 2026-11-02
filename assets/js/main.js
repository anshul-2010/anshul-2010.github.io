(function () {
  var root = document.documentElement;

  // Theme toggle (initial theme is set inline in <head> to avoid a flash).
  var toggle = document.querySelector(".theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
    });
  }

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Home: highlight the section link currently in view.
  var links = Array.prototype.slice.call(document.querySelectorAll(".subnav a"));
  if (links.length && "IntersectionObserver" in window) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove("active"); });
        var link = byId[entry.target.id];
        if (link) link.classList.add("active");
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }

  // Publications: copy BibTeX.
  document.querySelectorAll(".bibtex .copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.parentNode.querySelector("pre").textContent;
      navigator.clipboard.writeText(text).then(function () {
        btn.textContent = "Copied";
        setTimeout(function () { btn.textContent = "Copy"; }, 1500);
      });
    });
  });

  // Projects: filters, expand all, and opening a project from the URL hash.
  var projects = Array.prototype.slice.call(document.querySelectorAll("details.project"));
  if (!projects.length) return;

  var groups = Array.prototype.slice.call(document.querySelectorAll(".project-group"));
  var filters = Array.prototype.slice.call(document.querySelectorAll(".filter"));
  var empty = document.querySelector(".empty-state");

  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var tag = btn.getAttribute("data-filter");
      filters.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      var shown = 0;
      projects.forEach(function (p) {
        var match = tag === "all" || p.getAttribute("data-tags").split(" ").indexOf(tag) !== -1;
        p.hidden = !match;
        if (match) shown++;
      });
      groups.forEach(function (g) {
        g.hidden = !g.querySelector("details.project:not([hidden])");
      });
      if (empty) empty.hidden = shown > 0;
    });
  });

  var expandAll = document.querySelector(".expand-all");
  if (expandAll) {
    expandAll.addEventListener("click", function () {
      var open = expandAll.getAttribute("aria-pressed") !== "true";
      projects.forEach(function (p) { p.open = open; });
      expandAll.setAttribute("aria-pressed", open ? "true" : "false");
      expandAll.textContent = open ? "Collapse all" : "Expand all";
    });
  }

  function openFromHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    var target = id && document.getElementById(id);
    if (target && target.matches("details.project")) {
      target.open = true;
      target.scrollIntoView({ block: "start" });
    }
  }
  openFromHash();
  window.addEventListener("hashchange", openFromHash);
})();
