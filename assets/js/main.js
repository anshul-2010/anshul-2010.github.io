(function () {
  var root = document.documentElement;
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  // Gentle reveal of sections as they scroll into view.
  var revealables = $$(".section, .page-header, .atlas");
  if ("IntersectionObserver" in window && !reduceMotion) {
    revealables.forEach(function (el) { el.classList.add("reveal"); });
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); revealer.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    revealables.forEach(function (el) { revealer.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // Home: highlight the section link currently in view.
  var links = $$(".subnav a");
  if (links.length && "IntersectionObserver" in window) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove("active"); });
        var link = byId[entry.target.id];
        if (link) link.classList.add("active");
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  // Publications: copy BibTeX.
  $$(".bibtex .copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.parentNode.querySelector("pre").textContent;
      navigator.clipboard.writeText(text).then(function () {
        btn.textContent = "Copied";
        setTimeout(function () { btn.textContent = "Copy"; }, 1500);
      });
    });
  });

  // ---------------- Projects ----------------
  var cards = $$(".card[data-lane]");
  if (!cards.length) return;

  var LANES = [
    { key: "bio", label: "Biology" },
    { key: "vision", label: "Imaging & vision" },
    { key: "ml", label: "ML methods" },
    { key: "lang", label: "Language & interp." }
  ];
  var X0 = 2022, X1 = 2027;
  var now = new Date();
  var nowX = now.getFullYear() + now.getMonth() / 12;
  var pct = function (x) { return ((x - X0) / (X1 - X0)) * 100; };
  var titleOf = function (card) { return card.querySelector("h3").textContent.trim(); };
  var barFor = {};

  // Build the atlas: one lane per area, projects packed into rows so none overlap.
  var plot = document.querySelector(".atlas-plot");
  if (plot) {
    var inner = document.createElement("div");
    inner.className = "atlas-inner";
    var ROW = 16, PAD = 12;

    LANES.forEach(function (lane) {
      var items = cards
        .filter(function (c) { return c.getAttribute("data-lane") === lane.key; })
        .map(function (c) { return { card: c, s: +c.getAttribute("data-start"), e: +c.getAttribute("data-end") }; })
        .sort(function (a, b) { return a.s - b.s; });
      var rowEnds = [];
      items.forEach(function (it) {
        var r = 0;
        while (rowEnds[r] !== undefined && rowEnds[r] + 0.06 > it.s) r++;
        rowEnds[r] = it.e;
        it.row = r;
      });
      var rows = Math.max(rowEnds.length, 1);

      var laneEl = document.createElement("div");
      laneEl.className = "atlas-lane";
      laneEl.setAttribute("data-lane", lane.key);
      laneEl.innerHTML = '<span class="atlas-label">' + lane.label + '</span><div class="atlas-track"></div>';
      var track = laneEl.querySelector(".atlas-track");
      track.style.height = (rows * ROW + PAD * 2) + "px";

      items.forEach(function (it, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "atlas-bar";
        b.setAttribute("aria-label", titleOf(it.card));
        b.style.left = pct(it.s) + "%";
        b.style.width = Math.max(pct(it.e) - pct(it.s), 1.2) + "%";
        b.style.top = (PAD + it.row * ROW + 4) + "px";
        b.style.setProperty("--delay", (0.15 + (it.s - X0) * 0.12 + i * 0.03).toFixed(2) + "s");
        b._card = it.card;
        barFor[it.card.id] = b;
        track.appendChild(b);
      });
      inner.appendChild(laneEl);
    });

    var grid = document.createElement("div");
    grid.className = "atlas-grid";
    for (var y = X0; y <= X1 - 1; y++) {
      grid.insertAdjacentHTML("beforeend", '<span class="atlas-tick" style="left:' + pct(y) + '%">' + y + "</span>");
    }
    if (nowX > X0 && nowX < X1) {
      grid.insertAdjacentHTML("beforeend", '<span class="atlas-now" style="left:' + pct(nowX) + '%"><b>Now</b></span>');
    }
    inner.appendChild(grid);

    var tip = document.createElement("div");
    tip.className = "atlas-tip";
    tip.setAttribute("aria-hidden", "true");
    inner.appendChild(tip);
    plot.appendChild(inner);

    var showTip = function (bar) {
      var card = bar._card;
      var meta = card.querySelector(".p-meta").firstChild.textContent.trim();
      tip.innerHTML = titleOf(card) + "<small>" + meta + "</small>";
      var r = bar.getBoundingClientRect(), base = inner.getBoundingClientRect();
      tip.style.left = Math.min(Math.max(r.left - base.left + r.width / 2, 110), base.width - 110) + "px";
      tip.style.top = (r.top - base.top) + "px";
      tip.classList.add("is-on");
    };
    var hideTip = function () { tip.classList.remove("is-on"); };

    $$(".atlas-bar", inner).forEach(function (bar) {
      bar.addEventListener("mouseenter", function () { showTip(bar); bar._card.classList.add("is-hot"); });
      bar.addEventListener("focus", function () { showTip(bar); });
      bar.addEventListener("mouseleave", function () { hideTip(); bar._card.classList.remove("is-hot"); });
      bar.addEventListener("blur", hideTip);
      bar.addEventListener("click", function () { openCard(bar._card); });
    });
  }

  // Hovering a card lights up its mark on the atlas.
  cards.forEach(function (card) {
    var bar = barFor[card.id];
    if (!bar) return;
    card.addEventListener("mouseenter", function () { bar.classList.add("is-hot"); });
    card.addEventListener("mouseleave", function () { bar.classList.remove("is-hot"); });
  });

  // Filters: hide non-matching cards and dim their marks.
  var groups = $$(".project-group");
  var filters = $$(".filter");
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
      cards.forEach(function (c) {
        var match = tag === "all" || c.getAttribute("data-tags").split(" ").indexOf(tag) !== -1;
        c.hidden = !match;
        if (barFor[c.id]) barFor[c.id].classList.toggle("is-dim", !match);
        if (match) shown++;
      });
      groups.forEach(function (g) { g.hidden = !g.querySelector(".card:not([hidden])"); });
      if (empty) empty.hidden = shown > 0;
    });
  });

  // Reading panel.
  var modal = document.querySelector(".modal");
  var current = null;
  var visibleCards = function () { return cards.filter(function (c) { return !c.hidden; }); };

  function fill(card) {
    current = card;
    var detail = card.querySelector(".card-detail");
    var media = modal.querySelector(".modal-media");
    media.innerHTML = "";
    if (!detail.querySelector("figure")) {
      var img = card.querySelector(".card-media img").cloneNode();
      img.alt = "";
      media.appendChild(img);
    }
    var meta = card.querySelector(".p-meta").cloneNode(true);
    modal.querySelector(".modal-meta").innerHTML = meta.innerHTML;
    modal.querySelector(".modal-title").innerHTML = card.querySelector("h3 .card-link").innerHTML;
    modal.querySelector(".modal-body").innerHTML = detail.innerHTML;
    modal.setAttribute("data-lane", card.getAttribute("data-lane"));

    var list = visibleCards(), i = list.indexOf(card);
    var prev = modal.querySelector(".modal-prev"), next = modal.querySelector(".modal-next");
    prev.hidden = i <= 0;
    next.hidden = i >= list.length - 1;
    if (i > 0) prev.querySelector(".t").textContent = titleOf(list[i - 1]);
    if (i < list.length - 1) next.querySelector(".t").textContent = titleOf(list[i + 1]);
    modal.querySelector(".modal-inner").scrollTop = 0;
    modal.scrollTop = 0;
  }

  function openCard(card, fromHash) {
    if (!modal || typeof modal.showModal !== "function") { card.scrollIntoView(); return; }
    fill(card);
    if (!modal.open) { modal.showModal(); document.body.classList.add("modal-open"); }
    if (!fromHash) history.replaceState(null, "", "#" + card.id);
  }

  function closeModal() {
    if (modal.open) modal.close();
  }

  if (modal) {
    modal.addEventListener("close", function () {
      document.body.classList.remove("modal-open");
      history.replaceState(null, "", location.pathname + location.search);
      if (current) { var l = current.querySelector(".card-link"); if (l) l.focus({ preventScroll: true }); }
    });
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    modal.querySelector(".modal-close").addEventListener("click", closeModal);
    modal.querySelector(".modal-prev").addEventListener("click", function () {
      var list = visibleCards(); openCard(list[list.indexOf(current) - 1]);
    });
    modal.querySelector(".modal-next").addEventListener("click", function () {
      var list = visibleCards(); openCard(list[list.indexOf(current) + 1]);
    });
    modal.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" && !modal.querySelector(".modal-next").hidden) modal.querySelector(".modal-next").click();
      if (e.key === "ArrowLeft" && !modal.querySelector(".modal-prev").hidden) modal.querySelector(".modal-prev").click();
    });
  }

  cards.forEach(function (card) {
    card.querySelector(".card-link").addEventListener("click", function (e) {
      e.preventDefault();
      openCard(card);
    });
  });

  // Links like projects.html#amr (and in-page #evoguide) open that project.
  function openFromHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    var card = id && document.getElementById(id);
    if (card && card.matches(".card[data-lane]")) openCard(card, true);
  }
  if (document.readyState === "complete") setTimeout(openFromHash, 0);
  else window.addEventListener("load", function () { setTimeout(openFromHash, 0); });
  window.addEventListener("hashchange", openFromHash);
})();
