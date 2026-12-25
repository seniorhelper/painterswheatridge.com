/* "What your decade needs": tabs that follow the year picked in the hero, and a photo list that builds a ready-to-send text. */
(function () {
  "use strict";
  var box = document.getElementById("your-decade"), y = document.getElementById("a1y");
  if (box) {
    var tabs = [].slice.call(box.querySelectorAll("[role=tab]")), panes = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    box.classList.add("js");
    var show = function (i, focus) { tabs.forEach(function (t, k) { var on = k === i; t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1; panes[k].hidden = !on; }); if (focus) { tabs[i].focus(); } };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { show(i); });
      t.addEventListener("keydown", function (e) { var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); show((i + d + tabs.length) % tabs.length, true); } });
    });
    show(0);
    [].slice.call(document.querySelectorAll(".lh-years button")).forEach(function (b, i) { b.addEventListener("click", function () { show(i); year(b.getAttribute("data-year")); }); });
    [].slice.call(box.querySelectorAll("a[data-year]")).forEach(function (a) { a.addEventListener("click", function () { year(a.getAttribute("data-year")); }); });
  }
  var built = "";
  function year(v) { built = v; if (y && (!y.value || /^(19[5-7]0s|1980s or later|1950s or earlier)$/.test(y.value))) { y.value = v; } sms(); }
  var shots = document.getElementById("shot-list"), link = document.getElementById("shot-text"), count = document.getElementById("shot-count");
  function sms() {
    if (!shots || !link) { return; } var c = [].slice.call(shots.querySelectorAll("input:checked")).map(function (i) { return i.value; });
    count.textContent = c.length ? c.length + " of 5 ready" : "Tick them off as you go";
    link.href = "sms:+17202085645?&body=" + encodeURIComponent("Hi, I would like a free estimate for my home in Wheat Ridge." + (built ? " Built: " + built + "." : " Year built: ") + (c.length ? " Photos attached: " + c.join(", ") + "." : ""));
  }
  var v = document.getElementById("ask-visit"), r = document.getElementById("eca1a"); if (v && r) { v.addEventListener("click", function () { r.checked = true; }); }
  if (shots) { shots.addEventListener("change", sms); sms(); }
})();
