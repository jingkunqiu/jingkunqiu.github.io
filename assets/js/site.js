/* Small enhancements. The site reads and navigates fine without this file,
   except that e-mail addresses, the links to the PDFs of posters and long
   versions of papers, and the theme button stay hidden, and the language
   menu is a plain link to the page in the other language (choices made
   earlier in either menu still apply through the layout's inline script):
   if it does not run, the inline script in the layout drops the "js" class
   and the page falls back to its no-JavaScript layout. */
(function () {
  "use strict";

  var root = document.documentElement;
  /* Once only: the layout's inline script may have to ask for this file a
     second time. */
  if (root.hasAttribute("data-site-js")) return;
  var nav = document.querySelector(".nav");

  /* Menu button on narrow screens. */
  var burger = nav && nav.querySelector(".nav-burger");
  var panel = document.getElementById("nav-panel");
  var closeMenu = function () {};
  if (burger && panel) {
    var isOpen = function () {
      return nav.classList.contains("menu-open");
    };
    var setOpen = function (open) {
      nav.classList.toggle("menu-open", open);
      burger.setAttribute("aria-expanded", String(open));
    };
    closeMenu = function () {
      setOpen(false);
    };
    burger.addEventListener("click", function () {
      setOpen(!isOpen());
    });
    document.addEventListener("click", function (event) {
      if (!nav.contains(event.target)) setOpen(false);
    });
    /* Escape closes the menu; from inside it, focus goes back to the button. */
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || !isOpen()) return;
      var inPanel = panel.contains(document.activeElement);
      setOpen(false);
      if (inPanel) burger.focus();
    });
    /* Tabbing out of the top bar closes the menu, so it never covers focus. */
    nav.addEventListener("focusout", function (event) {
      if (event.relatedTarget && !nav.contains(event.relatedTarget)) setOpen(false);
    });
    /* Widening the window past the menu breakpoint closes the menu and keeps
       focus on the same link in the top bar. */
    window.matchMedia("(min-width: 1081px)").addEventListener("change", function () {
      var index = Array.prototype.indexOf.call(panel.querySelectorAll("a"), document.activeElement);
      setOpen(false);
      var twin = nav.querySelectorAll(".nav-links a")[index];
      if (index >= 0 && twin) twin.focus();
    });
    /* A page restored by the Back button comes back with the menu closed. */
    window.addEventListener("pageshow", function (event) {
      if (event.persisted) setOpen(false);
    });
  }

  /* Tell the layout that this script runs. */
  root.setAttribute("data-site-js", "");

  /* E-mail addresses, as on KU Leuven's pages: none of them is in the page
     source. Each is written as data-u and data-d, its parts before and after
     "@" spelt backwards (see _includes/email-data.html), and put together
     only when a visitor asks: "Show e-mail" on the home page shows all the
     addresses, the one in the footer turns into a link to the address, and
     "Email me" in the top bar opens the mail program. */
  var backwards = function (s) {
    return Array.from(s || "").reverse().join("");
  };
  var mailAddress = function (el) {
    return backwards(el.getAttribute("data-u")) + "@" + backwards(el.getAttribute("data-d"));
  };

  /* A new link to el's address, its text free to break before "@" on a
     narrow screen. In the footer it is a row like "Show e-mail" was, with
     its text in a span and the same arrow.
     The link appears where the visitor has just clicked, so for a moment it
     ignores clicks: the second click of a double click, or a quick second
     click, is not a request to write an e-mail. */
  var addressLink = function (el) {
    var address = mailAddress(el);
    var at = address.indexOf("@");
    var link = document.createElement("a");
    var text = el.querySelector("span") ? document.createElement("span") : link;
    link.className = el.className;
    link.href = "mailto:" + address;
    text.appendChild(document.createTextNode(address.slice(0, at)));
    text.appendChild(document.createElement("wbr"));
    text.appendChild(document.createTextNode(address.slice(at)));
    if (text !== link) link.appendChild(text);
    var arrow = el.querySelector("svg");
    if (arrow) link.appendChild(arrow.cloneNode(true));
    var shownAt = Date.now();
    link.addEventListener("click", function (event) {
      if (event.detail > 1 || Date.now() - shownAt < 800) event.preventDefault();
    });
    return link;
  };

  Array.prototype.forEach.call(document.querySelectorAll("[data-email-nojs]"), function (note) {
    note.hidden = true;
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-email-show]"), function (button) {
    button.hidden = false;
    button.addEventListener("click", function () {
      /* Change the page only once this click is over, so that no browser
         can hand the click on to the new link. */
      setTimeout(function () {
        var list = document.getElementById(button.getAttribute("aria-controls") || "");
        var first = null;
        if (list) {
          Array.prototype.forEach.call(list.querySelectorAll("[data-u]"), function (slot) {
            var link = addressLink(slot);
            slot.parentNode.replaceChild(link, slot);
            if (!first) first = link;
          });
          Array.prototype.forEach.call(list.querySelectorAll("[data-email-row]"), function (row) {
            row.hidden = false;
          });
          var gate = button.closest("[data-email-gate]");
          if (gate && gate.parentNode) gate.parentNode.removeChild(gate);
        } else if (button.parentNode) {
          first = addressLink(button);
          button.parentNode.replaceChild(first, button);
        }
        /* The button is gone: keep the keyboard on the address. */
        if (first) first.focus();
      }, 0);
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll("a[data-email-send]"), function (link) {
    link.addEventListener("click", function () {
      link.href = "mailto:" + mailAddress(link);
    });
  });

  /* Files such as a poster's PDF or a paper's long version, the same way:
     the page source never links to them. Each link holds data-f1 and
     data-f2, the two halves of the file's address spelt backwards (see
     _includes/file-data.html). It shows, with the "/" before it, only when
     this script runs, and gets the address only when a visitor reaches for
     it: pointer down, keyboard focus or click, so the middle button and
     "Copy link" work too, also from the keyboard. A click then downloads
     the file, once for a double click. */
  Array.prototype.forEach.call(document.querySelectorAll("a[data-file-get]"), function (link) {
    var arm = function () {
      link.href = backwards(link.getAttribute("data-f1")) + backwards(link.getAttribute("data-f2"));
      /* Empty: the browser names the file after its address, decoded, so a
         name with spaces or Chinese characters stays readable. */
      link.setAttribute("download", "");
    };
    link.addEventListener("pointerdown", arm);
    link.addEventListener("focus", arm);
    link.addEventListener("click", function (event) {
      arm();
      if (event.detail > 1) event.preventDefault();
    });
    var gate = link.closest("[data-file-gate]");
    (gate || link).hidden = false;
  });

  /* The language and theme buttons in the top bar each open a menu under
     them. A click on the button opens and closes it; a click elsewhere,
     Escape and tabbing away close it, and so does opening the other one or
     the site menu. Escape from inside it brings focus back to the button. */
  var pickMenu = function (pick) {
    var toggle = pick.querySelector("[aria-expanded]");
    var menu = document.getElementById(toggle.getAttribute("aria-controls"));
    var setOpen = function (open) {
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    };
    /* After a choice: the chosen icon is about to leave the menu, so focus
       inside it moves to the button. Only then, as Safari does not focus a
       clicked button and would draw a focus ring around this one after a
       mouse click. */
    var close = function () {
      if (menu.contains(document.activeElement)) toggle.focus();
      setOpen(false);
    };

    pick.hidden = false;
    toggle.addEventListener("click", function () {
      var open = menu.hidden;
      if (open) closeMenu();
      setOpen(open);
    });
    document.addEventListener("click", function (event) {
      if (!pick.contains(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !menu.hidden) close();
    });
    /* The other language is a link, but looks like the buttons beside it, so
       the space bar works on it as on them: it does not scroll the page, and
       chooses the link once let go, if it was also pressed there. */
    var pressed = null;
    menu.addEventListener("keydown", function (event) {
      if (event.key !== " ") return;
      pressed = event.target.closest("a");
      if (pressed) event.preventDefault();
    });
    menu.addEventListener("keyup", function (event) {
      if (event.key === " " && pressed) pressed.click();
    });
    menu.addEventListener("focusout", function () {
      pressed = null;
    });
    pick.addEventListener("focusout", function (event) {
      if (event.relatedTarget && !pick.contains(event.relatedTarget)) setOpen(false);
    });
    window.addEventListener("pageshow", function (event) {
      if (event.persisted) setOpen(false);
    });
    return { toggle: toggle, menu: menu, close: close };
  };
  var choiceIn = function (event, attribute) {
    var option = event.target.closest("[" + attribute + "]");
    return option && option.getAttribute(attribute);
  };

  /* Language. The site speaks English and Chinese; every page has a twin in
     the other language. Until a visitor chooses, the button shows 文A and
     the site follows their browser: arriving at an English page with a
     browser set to Chinese opens its Chinese twin (the layout's inline
     script does this before anything is drawn, and says there when not).
     The menu offers 文A, Chinese and English. A choice is stored
     (localStorage "lang"; 文A removes it) and opens the page in that
     language, where the button then shows its icon; on a page someone
     opened in the other language, the button shows the page's own. */
  var langPick = document.querySelector("[data-lang-pick]");
  if (langPick) {
    var langMenu = pickMenu(langPick);
    var pageLang = langPick.getAttribute("data-lang-pick");
    /* The button takes over from the link that stood in for it. */
    var plainLink = langPick.querySelector(".lang-link");
    langMenu.toggle.hidden = false;
    if (plainLink === document.activeElement) langMenu.toggle.focus();
    plainLink.hidden = true;
    var readLang = function () {
      var lang = null;
      try {
        lang = localStorage.getItem("lang");
      } catch (e) {}
      var chosen = lang === "en" || lang === "zh";
      if (chosen) root.setAttribute("data-lang-chosen", "");
      else root.removeAttribute("data-lang-chosen");
      langMenu.toggle.title = langMenu.toggle.getAttribute(chosen ? "data-label-here" : "data-label-auto");
    };
    langMenu.menu.addEventListener("click", function (event) {
      var choice = choiceIn(event, "data-lang-set");
      if (!choice) return;
      try {
        if (choice === "auto") localStorage.removeItem("lang");
        else localStorage.setItem("lang", choice);
      } catch (e) {}
      langMenu.close();
      var target = choice === "auto" ? root.getAttribute("data-browser-lang") : choice;
      /* Another language: 文A follows the menu's link to it. The link itself
         does the rest, and this page only changes its icon if the link
         opens in a new tab or window. */
      if (target && target !== pageLang) {
        if (choice === "auto") {
          location.href = langMenu.menu.querySelector("a[data-lang-set]").href;
          return;
        }
        if (!(event.ctrlKey || event.metaKey || event.shiftKey)) return;
      }
      readLang();
    });
    window.addEventListener("pageshow", function (event) {
      if (event.persisted) readLang();
    });
    window.addEventListener("storage", function (event) {
      if (event.key === "lang" || event.key === null) readLang();
    });
    readLang();
  }

  /* Dark or light mode. Until a visitor chooses, the page follows their
     device's setting and the theme button shows a monitor. Its menu offers
     the two other modes; a choice there puts its icon on the button and the
     one before it in the menu (the stylesheet shows the icons by
     data-theme), stores it (localStorage "theme", which the layout's inline
     script applies before anything is drawn; the monitor removes it), and
     closes the menu. The choice stays if the device's setting changes
     later. The button's title names the mode in use. The theme-color metas
     give the browser's own bar the page's colour while a choice applies;
     data-own keeps what the page says. */
  var themePick = document.querySelector("[data-theme-pick]");
  if (themePick) {
    var themeMenu = pickMenu(themePick);
    var themeMetas = Array.prototype.map.call(document.querySelectorAll('meta[name="theme-color"]'), function (meta) {
      return { meta: meta, own: meta.getAttribute("data-own") || meta.getAttribute("content") };
    });

    var showTheme = function () {
      var chosen = root.getAttribute("data-theme");
      var bg = getComputedStyle(root).getPropertyValue("--bg").trim();
      themeMenu.toggle.title = themeMenu.toggle.getAttribute("data-label-" + (chosen || "system"));
      /* The browser's own bar takes the page's colour. */
      themeMetas.forEach(function (item) {
        item.meta.setAttribute("content", chosen && bg ? bg : item.own);
      });
    };

    /* Every colour switches at once: transitions are off while the new
       colours are worked out (see .theme-switching in site.css). */
    var useTheme = function (theme) {
      root.classList.add("theme-switching");
      if (theme === "dark" || theme === "light") root.setAttribute("data-theme", theme);
      else root.removeAttribute("data-theme");
      void getComputedStyle(root).color;
      root.classList.remove("theme-switching");
      showTheme();
    };

    var readTheme = function () {
      var theme = null;
      try {
        theme = localStorage.getItem("theme");
      } catch (e) {}
      useTheme(theme);
    };

    themeMenu.menu.addEventListener("click", function (event) {
      var choice = choiceIn(event, "data-theme-set");
      if (!choice) return;
      try {
        if (choice === "system") localStorage.removeItem("theme");
        else localStorage.setItem("theme", choice);
      } catch (e) {}
      themeMenu.close();
      useTheme(choice);
    });
    /* Follow the latest choice on a page restored by Back or Forward, and in
       other open tabs. */
    window.addEventListener("pageshow", function (event) {
      if (event.persisted) readTheme();
    });
    window.addEventListener("storage", function (event) {
      if (event.key === "theme" || event.key === null) readTheme();
    });
    showTheme();
  }

  /* Letter keys follow the links in the top bar: [P] Publications, [A] ...
     A button in the footer turns them off (WCAG 2.1.4); the choice is kept.
     The links are marked with aria-keyshortcuts here, not in the page, so
     the shortcuts are announced only while they work. */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-links a[data-key]"));
  var toggle = document.querySelector("[data-keys-toggle]");
  var keysOff = false;

  var readKeys = function () {
    try {
      keysOff = localStorage.getItem("keys") === "off";
    } catch (e) {}
  };

  var applyKeys = function () {
    root.classList.toggle("keys-off", keysOff);
    navLinks.forEach(function (link) {
      if (keysOff) link.removeAttribute("aria-keyshortcuts");
      else link.setAttribute("aria-keyshortcuts", link.getAttribute("data-key").toUpperCase());
    });
    if (toggle) toggle.textContent = toggle.getAttribute(keysOff ? "data-label-on" : "data-label-off");
  };

  if (navLinks.length) {
    readKeys();
    applyKeys();
    if (toggle) {
      toggle.hidden = false;
      toggle.addEventListener("click", function () {
        keysOff = !keysOff;
        try {
          localStorage.setItem("keys", keysOff ? "off" : "on");
        } catch (e) {}
        applyKeys();
      });
    }
    /* Follow the latest choice on a page restored by Back or Forward, and in
       other open tabs. */
    window.addEventListener("pageshow", function (event) {
      if (!event.persisted) return;
      readKeys();
      applyKeys();
    });
    window.addEventListener("storage", function (event) {
      if (event.key !== "keys") return;
      readKeys();
      applyKeys();
    });
    document.addEventListener("keydown", function (event) {
      if (keysOff || event.repeat || event.defaultPrevented || event.isComposing) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (!/^[0-9a-z]$/i.test(event.key)) return;
      var target = event.target;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      var key = event.key.toLowerCase();
      var link = navLinks.filter(function (a) {
        return a.getAttribute("data-key") === key;
      })[0];
      if (!link) return;
      event.preventDefault();
      /* As on claude.dev, the key of the page you are on does nothing, so the
         chosen filter tab and the scroll position stay. */
      if (link.getAttribute("aria-current") === "page") return;
      link.click();
    });
  }

  /* Filter tabs on the Publications and Talks pages. The stylesheet shows
     them from the first paint; this makes them work. As on claude.dev, each
     tab shows one entry large: the one whose data-lead names the tab (see
     _includes/filter-leads.html). That entry's row stays hidden meanwhile.
     Also as on claude.dev, the entries change at once, without animation. */
  var tabs = document.querySelector("[data-tabs]");
  if (tabs) {
    var items = Array.prototype.slice.call(document.querySelectorAll(".list > li[data-type]"));
    var buttons = Array.prototype.slice.call(tabs.querySelectorAll("button[data-filter]"));
    var count = document.querySelector("[data-count]");
    var main = document.getElementById("main");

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

      var lead = items.filter(function (item) {
        var tabsFor = item.getAttribute("data-lead");
        return tabsFor !== null && tabsFor.split(",").indexOf(filter) >= 0;
      })[0];
      var leadEntry = lead ? lead.getAttribute("data-entry") : null;

      /* A shorter list would make the browser scroll the page up, moving the
         tab just clicked away from the pointer. Hold the height of the page
         while the entries change, then give back only the room below the
         window. No transition, so the height applies at once even under the
         reduced-motion rule. */
      var bottom = window.scrollY + window.innerHeight;
      if (main) {
        main.style.transitionProperty = "none";
        main.style.minHeight = main.getBoundingClientRect().height + "px";
      }

      /* leadEntry is null on a page without large variants, for example a
         page still cached from an earlier version of the site: then every
         row of the tab is shown. */
      items.forEach(function (item) {
        var show = item.hasAttribute("data-lead")
          ? item === lead
          : (filter === "all" || item.getAttribute("data-type") === filter) &&
            (leadEntry === null || item.getAttribute("data-entry") !== leadEntry);
        item.hidden = !show;
        /* An entry shown again would replay its page-load entrance. */
        item.classList.remove("stag");
      });

      if (main) {
        var spare = Math.floor(root.scrollHeight - bottom);
        if (spare > 0) main.style.minHeight = Math.max(0, main.getBoundingClientRect().height - spare) + "px";
      }
    });
  }
})();
