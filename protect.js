/* PvZ 1.0.4 — client-side code protection.
   Browsers cannot make JavaScript unreadable in absolute terms, but this
   blocks casual source viewing and the bundled game code is minified with
   mangled identifiers. */
(function () {
  "use strict";

  var NOTICE = "Просмотр и копирование кода игры запрещены. Играйте честно!";

  function block(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    try { console.log("%c" + NOTICE, "color:#ffd640;font-weight:700;"); } catch (_) {}
    return false;
  }

  document.addEventListener("contextmenu", block, { capture: true });
  document.addEventListener("dragstart", function (e) {
    var t = e.target;
    if (t && (t.tagName === "IMG" || t.tagName === "CANVAS")) block(e);
  }, { capture: true });

  document.addEventListener("keydown", function (e) {
    var key = String(e.key || "").toLowerCase();
    var mod = e.ctrlKey || e.metaKey;

    if (key === "f12") return block(e);
    if (mod && e.shiftKey && (key === "i" || key === "j" || key === "c" || key === "k")) return block(e);
    if (mod && (key === "u" || key === "s")) return block(e);
  }, { capture: true });
})();
