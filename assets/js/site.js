/* Small enhancements. The site reads and navigates fine without this file. */
(function () {
  "use strict";

  var nav = document.querySelector(".nav");

  /* Menu button on narrow screens. */
  var burger = nav && nav.querySelector(".nav-burger");
  if (burger) {
    var setOpen = function (open) {
      nav.classList.toggle("menu-open", open);
      burger.setAttribute("aria-expanded", String(open));
    };
    burger.addEventListener("click", function () {
      setOpen(!nav.classList.contains("menu-open"));
    });
    document.addEventListener("click", function (event) {
      if (!nav.contains(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setOpen(false);
    });
    window.matchMedia("(min-width: 1081px)").addEventListener("change", function () {
      setOpen(false);
    });
  }

  /* Number keys follow the links in the top bar: [1] About, [2] ... */
  document.addEventListener("keydown", function (event) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    if (!/^[0-9a-z]$/i.test(event.key)) return;
    var target = event.target;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    var link = document.querySelector('.nav-links a[data-key="' + event.key.toLowerCase() + '"]');
    if (!link) return;
    event.preventDefault();
    link.click();
  });

  /* Mark Chinese text as Chinese, so that browsers pick Chinese glyphs and
     screen readers a Chinese voice. Names typed in the data files, such as
     "Song Xi Chen (陈松蹊)", need no special markup this way. */
  var main = document.getElementById("main");
  if (main && document.createTreeWalker) {
    var han = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]+/;
    var walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    var texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);
    texts.forEach(function (node) {
      var parent = node.parentNode;
      if (!parent || parent.closest("[lang^='zh'], script, style")) return;
      var match = han.exec(node.nodeValue);
      while (match) {
        var rest = node.splitText(match.index);
        var after = rest.splitText(match[0].length);
        var span = document.createElement("span");
        span.lang = "zh-Hans";
        parent.replaceChild(span, rest);
        span.appendChild(rest);
        node = after;
        match = han.exec(node.nodeValue);
      }
    });
  }

  /* Filter tabs on the Presentations page. */
  var tabs = document.querySelector("[data-tabs]");
  if (tabs) {
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-type]"));
    var buttons = Array.prototype.slice.call(tabs.querySelectorAll("button[data-filter]"));
    var count = document.querySelector("[data-count]");

    tabs.hidden = false;
    if (count) count.hidden = true;

    tabs.addEventListener("click", function (event) {
      var button = event.target.closest("button[data-filter]");
      if (!button || button.classList.contains("on")) return;
      var filter = button.getAttribute("data-filter");

      buttons.forEach(function (other) {
        var on = other === button;
        other.classList.toggle("on", on);
        other.setAttribute("aria-pressed", String(on));
      });

      var shown = 0;
      items.forEach(function (item) {
        var show = filter === "all" || item.getAttribute("data-type") === filter;
        item.hidden = !show;
        item.classList.remove("stag", "pop");
        if (show) {
          item.style.setProperty("--p", shown);
          void item.offsetWidth; /* restart the entrance animation */
          item.classList.add("pop");
          shown += 1;
        }
      });
    });
  }
})();
