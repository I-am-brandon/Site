// Site scripts. Every page works without them; they only add conveniences.

// Footer, every page: a Copy button beside the email address, for people
// whose computer doesn't open mailto: links in the email app they use.
(function () {
  "use strict";

  var buttons = document.querySelectorAll("[data-copy]");
  if (!buttons.length || !navigator.clipboard || !window.isSecureContext) return;

  Array.prototype.forEach.call(buttons, function (button) {
    var label = button.querySelector("[data-copy-label]");
    var status = button.parentNode.querySelector("[data-copy-status]");
    var original = label.textContent;
    var timer;

    function show(text, message) {
      label.textContent = text;
      if (status) status.textContent = message;
      clearTimeout(timer);
      timer = setTimeout(function () {
        label.textContent = original;
        if (status) status.textContent = "";
      }, 2500);
    }

    button.hidden = false;
    button.addEventListener("click", function () {
      navigator.clipboard.writeText(button.getAttribute("data-copy")).then(function () {
        show("Copied", "Email address copied");
      }, function () {
        // Copying was blocked: select the address so it can be copied by hand.
        var link = button.parentNode.querySelector("a");
        if (link) window.getSelection().selectAllChildren(link);
        show(original, "Couldn't copy automatically. The address is selected.");
      });
    });
  });
})();

// Projects page: expanding cards, filters, "open all" and deep links.
(function () {
  "use strict";

  var projects = Array.prototype.slice.call(document.querySelectorAll(".project"));
  if (!projects.length) return;

  var filterButtons = Array.prototype.slice.call(document.querySelectorAll(".filters button"));
  var groupLabels = Array.prototype.slice.call(document.querySelectorAll(".group-label"));
  var lists = Array.prototype.slice.call(document.querySelectorAll(".project-list"));
  var count = document.querySelector(".list-bar__count");
  var toggleAll = document.querySelector("[data-toggle-all]");

  function setOpen(project, open) {
    var button = project.querySelector(".project__toggle");
    project.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function visibleProjects() {
    return projects.filter(function (p) { return !p.hidden; });
  }

  function updateToggleAll() {
    if (!toggleAll) return;
    var shown = visibleProjects();
    var allOpen = shown.length > 0 && shown.every(function (p) { return p.classList.contains("is-open"); });
    toggleAll.textContent = allOpen ? "Close all" : "Open all";
    toggleAll.setAttribute("data-state", allOpen ? "open" : "closed");
  }

  projects.forEach(function (project) {
    var button = project.querySelector(".project__toggle");
    button.addEventListener("click", function () {
      var open = !project.classList.contains("is-open");
      setOpen(project, open);
      if (open && project.id) {
        history.replaceState(null, "", "#" + project.id);
      }
      updateToggleAll();
    });
  });

  if (toggleAll) {
    toggleAll.addEventListener("click", function () {
      var open = toggleAll.getAttribute("data-state") !== "open";
      visibleProjects().forEach(function (p) { setOpen(p, open); });
      updateToggleAll();
    });
  }

  function applyFilter(filter) {
    var shownCount = 0;
    filterButtons.forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-filter") === filter ? "true" : "false");
    });
    projects.forEach(function (p) {
      var tags = (p.getAttribute("data-tags") || "").split(" ");
      var show = filter === "all" || tags.indexOf(filter) !== -1;
      var wasHidden = p.hidden;
      p.hidden = !show;
      p.classList.remove("is-shown");
      if (show) {
        shownCount += 1;
        if (wasHidden) {
          // Restart the fade for cards coming back into view.
          void p.offsetWidth;
          p.classList.add("is-shown");
        }
      }
    });
    lists.forEach(function (list) {
      var group = list.getAttribute("data-group");
      var any = list.querySelector(".project:not([hidden])") !== null;
      list.hidden = !any;
      groupLabels.forEach(function (label) {
        if (label.getAttribute("data-group") === group) label.hidden = !any;
      });
    });
    if (count) {
      count.textContent = shownCount === 1 ? "1 project" : shownCount + " projects";
    }
    updateToggleAll();
  }

  filterButtons.forEach(function (b) {
    b.addEventListener("click", function () {
      applyFilter(b.getAttribute("data-filter"));
    });
  });

  // Open the project named in the URL, e.g. projects.html#search-ranking
  function openFromHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    var target = document.getElementById(id);
    if (!target || !target.classList.contains("project")) return;
    if (target.hidden) applyFilter("all");
    setOpen(target, true);
    updateToggleAll();
    target.scrollIntoView({ block: "start" });
    target.querySelector(".project__toggle").focus({ preventScroll: true });
  }

  window.addEventListener("hashchange", openFromHash);
  applyFilter("all");
  openFromHash();
})();
