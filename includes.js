/* Shared partial includes + mobile menu toggle.
 * Single source of truth: partials/header.html, partials/footer.html.
 * Requires HTTP(S): fetch() is not available on file:// URLs. */
function buttonToggle(x) {
  x.classList.toggle("toggle");
  var open = x.classList.contains("toggle");
  x.setAttribute("aria-expanded", open ? "true" : "false");
  x.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("[data-include]").forEach(function (el) {
    var path = el.getAttribute("data-include");
    fetch(path)
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.text();
      })
      .then(function (html) {
        el.outerHTML = html;
      })
      .catch(function (err) {
        console.warn("include failed:", path, err);
      });
  });

  document.querySelectorAll(".lines-button").forEach(function (el) {
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        buttonToggle(el);
      }
    });
  });
});

function showMore() {
  var div = document.getElementById("shrinkthisdiv");
  var arrow = document.getElementById("arrow-id");
  if (div) div.classList.toggle("expand-div");
  if (arrow) arrow.classList.toggle("arrow-class");
}

document.addEventListener("click", function (e) {
  var link = e.target.closest("[data-calendly]");
  if (link) {
    if (window.Calendly && typeof Calendly.initPopupWidget === "function") {
      e.preventDefault();
      Calendly.initPopupWidget({ url: link.getAttribute("data-calendly") });
    }
    // Calendly script not loaded yet: let the href navigate (graceful fallback)
  }
  var btn = e.target.closest("[data-showmore]");
  if (btn) {
    e.preventDefault();
    showMore();
  }
});
