/* 8086 Assembly Tutorial - shared page script (no build step, works on GitHub Pages and offline) */
(function () {
  // ---------- theme ----------
  var saved = null;
  try { saved = localStorage.getItem("asm-theme"); } catch (e) {}
  if (saved) document.documentElement.setAttribute("data-theme", saved);
  window.toggleTheme = function () {
    var t = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    try { localStorage.setItem("asm-theme", t); } catch (e) {}
    location.reload(); // flowcharts are re-drawn in the new colours
  };
})();

document.addEventListener("DOMContentLoaded", function () {
  // ---------- assembly syntax highlighter ----------
  var REG = /^(AX|BX|CX|DX|AH|AL|BH|BL|CH|CL|DH|DL|SI|DI|SP|BP|CS|DS|SS|ES|IP)$/i;
  var DIR = /^(\.MODEL|\.STACK|\.DATA|\.CODE|PROC|ENDP|END|DB|DW|DD|DQ|DT|DUP|EQU|PTR|BYTE|WORD|OFFSET|SMALL|MEDIUM|COMPACT|LARGE|HUGE|NEAR|FAR|@DATA)$/i;
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function hlLine(line) {
    // split off comment (a ';' outside quotes)
    var inq = false, q = "", cut = -1;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (inq) { if (ch === q) inq = false; }
      else if (ch === "'" || ch === '"') { inq = true; q = ch; }
      else if (ch === ";") { cut = i; break; }
    }
    var body = cut >= 0 ? line.slice(0, cut) : line, com = cut >= 0 ? line.slice(cut) : "";
    var out = "", first = true;
    var re = /('[^']*'?|"[^"]*"?)|([A-Za-z_.@?$][\w.@?$]*:?)|(\b[0-9][0-9A-Fa-f]*[HhBbDd]?\b)|(\s+)|(.)/g, m;
    while ((m = re.exec(body))) {
      if (m[1]) out += '<span class="s">' + esc(m[1]) + "</span>";
      else if (m[2]) {
        var w = m[2];
        if (/:$/.test(w)) out += '<span class="l">' + esc(w) + "</span>";
        else if (REG.test(w)) out += '<span class="r">' + w + "</span>";
        else if (DIR.test(w)) out += '<span class="d">' + w + "</span>";
        else if (first) out += '<span class="k">' + w + "</span>";
        else out += esc(w);
        first = false;
      } else if (m[3]) { out += '<span class="n">' + m[3] + "</span>"; first = false; }
      else out += esc(m[0]);
    }
    if (com) out += '<span class="c">' + esc(com) + "</span>";
    return out;
  }
  document.querySelectorAll("pre.asm code").forEach(function (c) {
    c.innerHTML = c.textContent.split("\n").map(hlLine).join("\n");
  });

  // ---------- copy buttons ----------
  document.querySelectorAll(".codebox .copy").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = b.closest(".codebox").querySelector("pre.asm").innerText;
      var done = function () { b.textContent = "Copied!"; setTimeout(function () { b.textContent = "Copy"; }, 1400); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, done);
      else { var a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); document.execCommand("copy"); a.remove(); done(); }
    });
  });

  // ---------- sidebar ----------
  var side = document.querySelector(".sidebar");
  var mb = document.querySelector(".menu-btn");
  if (mb) mb.addEventListener("click", function () { side.classList.toggle("open"); });
  var act = side && side.querySelector("a.active");
  if (act) act.scrollIntoView({ block: "center" });
  var search = document.getElementById("search");
  if (search) search.addEventListener("input", function () {
    var v = search.value.trim().toLowerCase();
    side.querySelectorAll("a").forEach(function (a) {
      a.classList.toggle("hide", v && a.textContent.toLowerCase().indexOf(v) < 0);
    });
  });

  // ---------- answers: open/close all ----------
  document.querySelectorAll("[data-answers]").forEach(function (b) {
    b.addEventListener("click", function () {
      var open = b.getAttribute("data-answers") === "open";
      document.querySelectorAll(".qa details").forEach(function (d) { d.open = open; });
      if (open && window.__renderMermaid) window.__renderMermaid();
    });
  });

  // ---------- flowcharts (Mermaid, bundled locally) ----------
  if (window.mermaid) {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    mermaid.initialize({
      startOnLoad: false, securityLevel: "strict", theme: "base",
      flowchart: { curve: "basis", htmlLabels: true, nodeSpacing: 28, rankSpacing: 34, padding: 10 },
      themeVariables: dark ? {
        primaryColor: "#123527", primaryBorderColor: "#04AA6D", primaryTextColor: "#e6e8eb",
        lineColor: "#9aa3ad", fontSize: "14px", background: "#16181d", mainBkg: "#123527", textColor: "#e6e8eb", edgeLabelBackground: "#16181d"
      } : {
        primaryColor: "#DDF3E9", primaryBorderColor: "#04AA6D", primaryTextColor: "#1f2328",
        lineColor: "#5b6470", fontSize: "14px", background: "#ffffff", mainBkg: "#DDF3E9", textColor: "#1f2328", edgeLabelBackground: "#ffffff"
      }
    });
    // Render only flowcharts that are visible (answers inside closed <details> wait until opened)
    window.__renderMermaid = function () {
      var nodes = Array.prototype.filter.call(document.querySelectorAll("pre.mermaid:not([data-processed])"), function (n) {
        return n.offsetParent !== null;
      });
      if (nodes.length) mermaid.run({ nodes: nodes });
    };
    window.__renderMermaid();
    document.querySelectorAll("details").forEach(function (d) {
      d.addEventListener("toggle", function () { if (d.open) window.__renderMermaid(); });
    });
  }

  // ---------- interactive demos ----------
  if (window.initDemos) window.initDemos();
});
