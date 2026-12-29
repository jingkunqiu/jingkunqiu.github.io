/* Small enhancements. The site reads and navigates fine without this file,
   except that e-mail addresses, the links to the PDFs of posters and long
   versions of papers, and the theme button stay hidden, and that the
   language button has no menu but switches to the next language (the
   layout's inline script does that, and applies choices made earlier): if
   it does not run, that script drops the "js" class and the page falls back
   to its no-JavaScript layout. */
(function () {
  "use strict";

  var root = document.documentElement;
  var main = document.getElementById("main");
  /* A page holds its parts once in each language and shows one of them (see
     the layout), so everything here is set up for each: the parts of another
     language are ready when a visitor switches to it. */
  var each = function (selector, work) {
    Array.prototype.forEach.call(document.querySelectorAll(selector), work);
  };

  /* Runs work after a click anywhere on the page. Safari on an iPhone or
     iPad reports a tap on plain text or an empty spot only as a pointer
     event. */
  var onClickAnywhere = function (work) {
    document.addEventListener("click", work);
    document.addEventListener("pointerup", work);
  };

  /* Holding Enter down, or a double click, counts as one press: it neither
     closes the menu that it has just opened, nor turns the letter keys back
     on, nor downloads a file twice, nor asks for the mail program again and
     again. */
  document.addEventListener("keydown", function (event) {
    if (event.repeat && event.key === "Enter" && event.target.closest("a, button")) event.preventDefault();
  });
  document.addEventListener("click", function (event) {
    if (event.detail < 2) return;
    if (event.target.closest("[aria-expanded], [data-keys-toggle]")) event.stopPropagation();
    else if (event.target.closest('[data-file-get], a[href^="mailto:"]')) event.preventDefault();
  }, true);

  /* While a page opens, its parts appear one after another. One that the
     keyboard reaches before its turn appears at once. (Not on a press of the
     mouse: the part would jump away from under the pointer.) */
  document.addEventListener("focusin", function (event) {
    var part = event.target.closest(".stag");
    if (part && event.target.matches(":focus-visible")) part.classList.remove("stag");
  });

  /* Menu button on narrow screens. */
  each(".nav", function (nav) {
    var burger = nav.querySelector(".nav-burger");
    var panel = nav.querySelector(".nav-panel");
    var isOpen = function () {
      return nav.classList.contains("menu-open");
    };
    var setOpen = function (open) {
      nav.classList.toggle("menu-open", open);
      burger.setAttribute("aria-expanded", String(open));
    };
    burger.addEventListener("click", function () {
      setOpen(!isOpen());
    });
    /* A click elsewhere closes the menu, and so does one on the language or
       theme button, whose menu opens instead. */
    onClickAnywhere(function (event) {
      if (!nav.contains(event.target) || event.target.closest(".pick")) setOpen(false);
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
    /* Widening the window past the menu breakpoint (1080px, as in site.css)
       closes the menu and keeps focus on the same link in the top bar. */
    window.matchMedia("(max-width: 67.5em)").addEventListener("change", function () {
      var index = Array.prototype.indexOf.call(panel.querySelectorAll("a"), document.activeElement);
      setOpen(false);
      var twin = nav.querySelectorAll(".nav-links a")[index];
      if (index >= 0 && twin) twin.focus();
    });
    /* A page restored by the Back button comes back with the menu closed. */
    window.addEventListener("pageshow", function (event) {
      if (event.persisted) setOpen(false);
    });
  });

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
     narrow screen (which Chrome would read out as a space, hence the
     aria-label). In the footer it is a row like "Show e-mail" was, with its
     text in a span and the same arrow.
     The link appears where the visitor has just clicked, so for a moment it
     ignores clicks: a quick second click is not a request to write an
     e-mail. */
  var addressLink = function (el) {
    var address = mailAddress(el);
    var at = address.indexOf("@");
    var link = document.createElement("a");
    var text = el.querySelector("span") ? document.createElement("span") : link;
    link.className = el.className;
    link.href = "mailto:" + address;
    link.setAttribute("aria-label", address);
    text.appendChild(document.createTextNode(address.slice(0, at)));
    text.appendChild(document.createElement("wbr"));
    text.appendChild(document.createTextNode(address.slice(at)));
    if (text !== link) link.appendChild(text);
    var arrow = el.querySelector("svg");
    if (arrow) link.appendChild(arrow.cloneNode(true));
    var shownAt = Date.now();
    link.addEventListener("click", function (event) {
      if (Date.now() - shownAt < 800) event.preventDefault();
    });
    return link;
  };

  /* Puts the address or addresses in place of a "Show e-mail" button, and
     returns the first link. */
  var showEmail = function (button) {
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
    return first;
  };

  each("[data-email-nojs]", function (note) {
    note.hidden = true;
  });
  each("[data-email-show]", function (button) {
    button.hidden = false;
    button.addEventListener("click", function () {
      /* Change the page only once this click is over, so that no browser
         can hand the click on to the new link. */
      setTimeout(function () {
        /* The same button in the other languages has done its work, too. */
        each(button.hasAttribute("aria-controls") ? "[data-email-show][aria-controls]" : "[data-email-show]:not([aria-controls])", function (twin) {
          var first = showEmail(twin);
          /* The button is gone: keep the keyboard on the address. */
          if (twin === button && first) first.focus();
        });
      }, 0);
    });
  });

  /* Some links get their address only when a visitor reaches for them:
     pointer down, keyboard focus or click, so the middle button and "Copy
     link" work too, also from the keyboard. */
  var whenReached = function (selector, work) {
    each(selector, function (link) {
      ["pointerdown", "focus", "click"].forEach(function (reach) {
        link.addEventListener(reach, function () {
          work(link);
        });
      });
    });
  };
  whenReached("a[data-email-send]", function (link) {
    link.href = "mailto:" + mailAddress(link);
  });

  /* Files such as a poster's PDF or a paper's long version, the same way:
     the page source never links to them. Each link holds data-f1 and
     data-f2, the two halves of the file's address spelt backwards (see
     _includes/file-data.html). It shows, with the "/" before it, only when
     this script runs, and gets the address only when a visitor reaches for
     it. A click then downloads the file. */
  each("a[data-file-get]", function (link) {
    (link.closest("[data-file-gate]") || link).hidden = false;
  });
  whenReached("a[data-file-get]", function (link) {
    link.href = backwards(link.getAttribute("data-f1")) + backwards(link.getAttribute("data-f2"));
    /* Empty: the browser names the file after its address, decoded, so a
       name with spaces or Chinese characters stays readable. */
    link.setAttribute("download", "");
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
      setOpen(menu.hidden);
    });
    menu.addEventListener("click", function (event) {
      if (byPointer(event)) lastChoice = event;
    });
    onClickAnywhere(function (event) {
      if (!pick.contains(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !menu.hidden) close();
    });
    /* While the menu is open, the arrow keys go up and down from the button
       through the settings under it, as Tab does. */
    pick.addEventListener("keydown", function (event) {
      var step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
      if (!step || menu.hidden) return;
      event.preventDefault();
      var stops = Array.prototype.filter.call(pick.querySelectorAll("button"), function (button) {
        return button.getClientRects().length;
      });
      var next = stops[stops.indexOf(document.activeElement) + step];
      if (next) next.focus();
    });
    pick.addEventListener("focusout", function (event) {
      if (event.relatedTarget && !pick.contains(event.relatedTarget)) setOpen(false);
    });
    window.addEventListener("pageshow", function (event) {
      if (event.persisted) setOpen(false);
    });
    return { toggle: toggle, menu: menu, close: close };
  };
  /* A choice closes its menu, and the second click of a double click would go
     to what was under it: the name, which leads to the home page, or a filter
     tab. So, just after a choice, a click in the same place does nothing. */
  var lastChoice = null;
  document.addEventListener("click", function (event) {
    if (lastChoice && event.timeStamp - lastChoice.timeStamp < 500 && Math.abs(event.pageX - lastChoice.pageX) < 24 && Math.abs(event.pageY - lastChoice.pageY) < 24) {
      event.preventDefault();
      event.stopPropagation();
    } else lastChoice = null;
  }, true);
  var pickMenus = function (selector) {
    return Array.prototype.map.call(document.querySelectorAll(selector), pickMenu);
  };
  var choiceIn = function (event, attribute) {
    var option = event.target.closest("[" + attribute + "]");
    return option && option.getAttribute(attribute);
  };
  /* Whether a click in a menu comes from a mouse or a finger. The keyboard's
     has detail 0. One from a screen reader looks like the mouse's in Chrome
     and Firefox, but without a pointer over the menu. */
  var byPointer = function (event) {
    return event.detail > 0 && event.currentTarget.matches(":hover");
  };

  /* Language. Until a visitor chooses, the button shows 文A and the site
     follows their browser. The menu offers 文A and the languages; a choice
     there is stored (localStorage "lang"; 文A removes it) and shows the page
     in that language at once, with its icon on the button. The layout's
     inline script does the showing (showLang), as when a page opens. */
  var langMenus = pickMenus("[data-lang-pick]");
  if (langMenus.length && window.showLang) {
    var useLang = function (chosen) {
      var before = root.getAttribute("data-lang");
      window.showLang(chosen);
      var label = root.hasAttribute("data-lang-chosen") ? "data-label-here" : "data-label-auto";
      langMenus.forEach(function (item) {
        item.toggle.title = item.toggle.getAttribute(label);
      });
      if (root.getAttribute("data-lang") === before) return;
      /* The new language appears at once, without the entrance of a page
         that opens, and without the room that the filter tabs held. */
      root.classList.remove("intro");
      each(".stag", function (part) {
        part.classList.remove("stag");
      });
      if (main) main.style.minHeight = "";
      /* Firefox tells a screen reader the language of the photo's description
         only when the photo is put in the page. */
      each(".shot img", function (photo) {
        photo.replaceWith(photo);
      });
    };

    var readLang = function () {
      var lang = null;
      try {
        lang = localStorage.getItem("lang");
      } catch (e) {}
      useLang(lang);
    };

    langMenus.forEach(function (item) {
      item.menu.addEventListener("click", function (event) {
        var choice = choiceIn(event, "data-lang-set");
        if (!choice) return;
        try {
          if (choice === "auto") localStorage.removeItem("lang");
          else localStorage.setItem("lang", choice);
        } catch (e) {}
        /* After a choice from the keyboard or with a screen reader, the focus
           goes to the button that shows now, which can be another
           language's. After the mouse it does not, so that the space bar
           scrolls the page. */
        var pointed = byPointer(event);
        item.close();
        useLang(choice);
        if (!pointed) document.querySelector('[data-only="' + root.getAttribute("data-lang") + '"] .lang').focus();
      });
    });
    /* Follow the latest choice on a page restored by Back or Forward, and in
       other open tabs. */
    window.addEventListener("pageshow", function (event) {
      if (event.persisted) readLang();
    });
    window.addEventListener("storage", function (event) {
      if (event.key === "lang" || event.key === null) readLang();
    });
    useLang(root.getAttribute("data-lang-chosen"));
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
  var themeMenus = pickMenus("[data-theme-pick]");
  if (themeMenus.length) {
    var themeMetas = Array.prototype.map.call(document.querySelectorAll('meta[name="theme-color"]'), function (meta) {
      return { meta: meta, own: meta.getAttribute("data-own") || meta.getAttribute("content") };
    });

    var showTheme = function () {
      var chosen = root.getAttribute("data-theme");
      var bg = getComputedStyle(root).getPropertyValue("--bg").trim();
      themeMenus.forEach(function (item) {
        item.toggle.title = item.toggle.getAttribute("data-label-" + (chosen || "system"));
      });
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

    themeMenus.forEach(function (item) {
      item.menu.addEventListener("click", function (event) {
        var choice = choiceIn(event, "data-theme-set");
        if (!choice) return;
        try {
          if (choice === "system") localStorage.removeItem("theme");
          else localStorage.setItem("theme", choice);
        } catch (e) {}
        var pointed = byPointer(event);
        item.close();
        useTheme(choice);
        if (!pointed) item.toggle.focus();
      });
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
     The buttons in the footer and beside the hint on the home page turn them
     off (WCAG 2.1.4); the choice is kept.
     The links, and those in the menu of narrow screens, are marked with
     aria-keyshortcuts here, not in the page, so the shortcuts are announced
     only while they work. */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a[data-key]"));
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
  };

  if (navLinks.length) {
    readKeys();
    applyKeys();
    each("[data-keys-toggle]", function (toggle) {
      toggle.hidden = false;
      toggle.addEventListener("click", function () {
        keysOff = !keysOff;
        try {
          localStorage.setItem("keys", keysOff ? "off" : "on");
        } catch (e) {}
        applyKeys();
      });
    });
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
  var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-tabs] button[data-filter]"));
  if (buttons.length) {
    var items = Array.prototype.slice.call(document.querySelectorAll(".list > li[data-type]"));

    each("[data-tabs]", function (tabs) {
      tabs.hidden = false;
    });
    each("[data-count]", function (count) {
      count.hidden = true;
    });

    /* All languages at once, so that a tab stays chosen when a visitor
       switches between them. */
    var useFilter = function (filter) {
      buttons.forEach(function (other) {
        var on = other.getAttribute("data-filter") === filter;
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
        var isLead = leadEntry !== null && item.getAttribute("data-entry") === leadEntry;
        var show = item.hasAttribute("data-lead")
          ? isLead
          : (filter === "all" || item.getAttribute("data-type") === filter) && !isLead;
        item.hidden = !show;
        /* An entry shown again would replay its page-load entrance. */
        item.classList.remove("stag");
      });

      if (main) {
        var spare = Math.floor(root.scrollHeight - bottom);
        if (spare > 0) main.style.minHeight = Math.max(0, main.getBoundingClientRect().height - spare) + "px";
      }
    };

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        if (!button.classList.contains("on")) useFilter(button.getAttribute("data-filter"));
      });
    });
  }
})();
