// The dev copy's local Phave port. The header's Port menu keeps it in a
// cookie; this file reads it before the site tag loads, so the dev pages
// talk to whichever local Phave is running (3000 until one is picked).
(function () {
  var NAME = "hd_phave_port";
  var DEFAULT = 3000;

  function valid(value) {
    var n = Number(value);
    return /^\d{2,5}$/.test(String(value)) && n > 0 && n < 65536;
  }

  var found = document.cookie.match(/(?:^|;\s*)hd_phave_port=(\d+)/);
  var port = found && valid(found[1]) ? Number(found[1]) : DEFAULT;
  window.hdPhavePort = port;

  // Writes the tag right after the script that calls it, so a copy beside a
  // form stays beside the form. A script added this way loads async.
  window.hdPhaveTag = function (src, attrs) {
    var here = document.currentScript;
    var tag = document.createElement("script");
    tag.src = src.replace("{port}", String(port));
    for (var name in attrs) tag.setAttribute(name, attrs[name]);
    if (here && here.parentNode) here.parentNode.insertBefore(tag, here.nextSibling);
    else document.head.appendChild(tag);
  };

  function use(value) {
    if (!valid(value)) return false;
    var secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = NAME + "=" + Number(value) + "; path=/harbordesk/dev; max-age=31536000; SameSite=Lax" + secure;
    location.reload();
    return true;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var menu = document.querySelector(".port-picker");
    if (!menu) return;
    var summary = menu.querySelector("summary");
    summary.querySelector(".port-now").textContent = ":" + port;
    summary.setAttribute("aria-label", summary.getAttribute("title") + ": " + port);
    menu.querySelectorAll("[data-port]").forEach(function (button) {
      if (Number(button.getAttribute("data-port")) === port) button.setAttribute("aria-current", "true");
      button.addEventListener("click", function () { use(button.getAttribute("data-port")); });
    });
    var form = menu.querySelector("form");
    var input = form.querySelector("input");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!use(input.value.trim())) input.setAttribute("aria-invalid", "true");
    });
    input.addEventListener("input", function () { input.removeAttribute("aria-invalid"); });
  });
})();
