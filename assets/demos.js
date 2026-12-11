/* Small interactive demos. Each <div class="demo" data-demo="name"> is filled in here. */
window.initDemos = function () {
  function h(n) { return (n >>> 0).toString(16).toUpperCase(); }
  function hx(n, w) { var s = h(n); while (s.length < w) s = "0" + s; return s + "H"; }
  function bin8(n) { var s = (n & 255).toString(2); while (s.length < 8) s = "0" + s; return s; }
  function parity(n) { var c = 0; n &= 255; while (n) { c += n & 1; n >>= 1; } return c % 2 === 0; }

  var D = {
    // ------------------------------------------------ ADD / SUB / CMP flags
    flags: function (el) {
      el.innerHTML = '<h4>Flags after an 8-bit ADD, SUB or CMP</h4>' +
        '<div class="ctl">AL = <input id="fa" value="7F" size="4"> H &nbsp; <select id="fop"><option>ADD</option><option>SUB</option><option>CMP</option></select>' +
        ' &nbsp;operand = <input id="fb" value="01" size="4"> H <button id="fgo">Run</button></div>' +
        '<div class="regs"><div class="reg">Result AL = <b id="fres">-</b></div><div class="reg">binary <b id="fbin">-</b></div></div>' +
        '<div class="flagrow" style="margin-top:8px" id="frow"></div><div class="log" id="flog"></div>';
      function run() {
        var a = parseInt(el.querySelector("#fa").value, 16) & 255, b = parseInt(el.querySelector("#fb").value, 16) & 255;
        var op = el.querySelector("#fop").value, r, cf, of, af;
        if (op === "ADD") { r = a + b; cf = r > 255; af = ((a & 15) + (b & 15)) > 15; of = ((a ^ r) & (b ^ r) & 128) !== 0; }
        else { r = a - b; cf = a < b; af = (a & 15) < (b & 15); of = ((a ^ b) & (a ^ r) & 128) !== 0; }
        var res = r & 255;
        var F = { CF: cf, ZF: res === 0, SF: (res & 128) !== 0, OF: of, PF: parity(res), AF: af };
        el.querySelector("#fres").textContent = op === "CMP" ? hx(a, 2) + " (unchanged)" : hx(res, 2);
        el.querySelector("#fbin").textContent = bin8(res);
        el.querySelector("#frow").innerHTML = Object.keys(F).map(function (k) {
          return '<span class="' + (F[k] ? "set" : "") + '">' + k + " = " + (F[k] ? 1 : 0) + "</span>";
        }).join("");
        el.querySelector("#flog").textContent = op === "CMP" ? "CMP subtracts only to set flags; AL keeps its value." :
          (F.CF ? "Carry out of bit 7, so CF = 1. " : "") + (F.OF ? "Signed overflow, so OF = 1." : "");
      }
      el.querySelector("#fgo").onclick = run; run();
    },

    // ------------------------------------------------ stack
    stack: function (el) {
      el.innerHTML = '<h4>PUSH and POP on the stack</h4>' +
        '<div class="regs"><div class="reg">AX = <b>1111H</b></div><div class="reg">BX = <b>2222H</b></div><div class="reg">CX = <b id="scx">0000H</b></div><div class="reg">DX = <b id="sdx">0000H</b></div><div class="reg">SP = <b id="ssp">0100H</b></div></div>' +
        '<div class="ctl"><button data-p="1111H">PUSH AX</button><button data-p="2222H">PUSH BX</button>' +
        '<button class="alt" data-o="cx">POP CX</button><button class="alt" data-o="dx">POP DX</button><button class="alt" id="sreset">Reset</button></div>' +
        '<div class="stackview" id="sv"></div><div class="log" id="slog">The stack is empty. SP = 0100H.</div>';
      var st = [], sp = 0x100;
      function draw(msg) {
        el.querySelector("#sv").innerHTML = st.map(function (v, i) {
          return '<div class="' + (i === st.length - 1 ? "top" : "") + '">' + v + "  @" + hx(0x100 - 2 * (i + 1), 4) + "</div>";
        }).join("");
        el.querySelector("#ssp").textContent = hx(sp, 4); el.querySelector("#slog").textContent = msg;
      }
      el.querySelectorAll("[data-p]").forEach(function (b) {
        b.onclick = function () { if (st.length >= 6) return draw("Demo limit reached."); st.push(b.dataset.p); sp -= 2; draw(b.textContent + ": SP − 2 = " + hx(sp, 4) + ", then " + b.dataset.p + " is stored."); };
      });
      el.querySelectorAll("[data-o]").forEach(function (b) {
        b.onclick = function () {
          if (!st.length) return draw("Stack is empty: nothing to POP.");
          var v = st.pop(); sp += 2; el.querySelector("#s" + b.dataset.o).textContent = v;
          draw(b.textContent + ": " + v + " is read from the top, then SP + 2 = " + hx(sp, 4) + ". (Last in, first out)");
        };
      });
      el.querySelector("#sreset").onclick = function () { st = []; sp = 0x100; el.querySelector("#scx").textContent = "0000H"; el.querySelector("#sdx").textContent = "0000H"; draw("Reset."); };
      draw("The stack is empty. SP = 0100H.");
    },

    // ------------------------------------------------ shift / rotate
    shift: function (el) {
      el.innerHTML = '<h4>Shift and rotate, one bit at a time</h4>' +
        '<div class="ctl">AL = <input id="ra" value="11001011" size="10"> b &nbsp; CF = <select id="rcf"><option>0</option><option selected>1</option></select>' +
        ' <select id="rop"><option>SHL</option><option>SHR</option><option>SAR</option><option>ROL</option><option>ROR</option><option>RCL</option><option>RCR</option></select>' +
        ' <button id="rgo">Apply 1 time</button><button class="alt" id="rset">Load</button></div>' +
        '<div class="bitrow" id="rbits"></div><div class="log" id="rlog"></div>';
      var v, cf;
      function load() { v = parseInt(el.querySelector("#ra").value.replace(/[^01]/g, "") || "0", 2) & 255; cf = +el.querySelector("#rcf").value; draw("Loaded."); }
      function draw(m) {
        var b = bin8(v), s = "";
        for (var i = 0; i < 8; i++) s += '<div class="bit ' + (b[i] === "1" ? "on" : "") + '">' + b[i] + "</div>";
        el.querySelector("#rbits").innerHTML = s + '<div class="bit cf">CF=' + cf + "</div>";
        el.querySelector("#rlog").textContent = m + "   AL = " + hx(v, 2) + " (" + v + ")";
      }
      el.querySelector("#rset").onclick = load;
      el.querySelector("#rgo").onclick = function () {
        var op = el.querySelector("#rop").value, msb = (v >> 7) & 1, lsb = v & 1, old = cf;
        if (op === "SHL") { cf = msb; v = (v << 1) & 255; }
        if (op === "SHR") { cf = lsb; v = v >> 1; }
        if (op === "SAR") { cf = lsb; v = (v >> 1) | (msb << 7); }
        if (op === "ROL") { cf = msb; v = ((v << 1) | msb) & 255; }
        if (op === "ROR") { cf = lsb; v = (v >> 1) | (lsb << 7); }
        if (op === "RCL") { cf = msb; v = ((v << 1) | old) & 255; }
        if (op === "RCR") { cf = lsb; v = (v >> 1) | (old << 7); }
        draw(op + " AL,1 done.");
      };
      load();
    },

    // ------------------------------------------------ LOOP
    loop: function (el) {
      el.innerHTML = '<h4>How LOOP counts CX down</h4>' +
        '<div class="ctl">MOV CX, <input id="lc" value="5" size="3"> <label><input type="checkbox" id="ljz" checked> use JCXZ guard</label>' +
        ' <button id="lstep">Step</button><button class="alt" id="lrun">Run all</button><button class="alt" id="lreset">Reset</button></div>' +
        '<div class="regs"><div class="reg">CX = <b id="lcx">-</b></div><div class="reg">times printed = <b id="ln">0</b></div></div>' +
        '<div class="screen" id="lscr"></div><div class="log" id="llog"></div>';
      var cx, n, done;
      function reset() {
        cx = Math.max(0, Math.min(65535, parseInt(el.querySelector("#lc").value) || 0)); n = 0; done = false;
        el.querySelector("#lscr").textContent = "";
        if (cx === 0 && el.querySelector("#ljz").checked) { done = true; say("CX = 0, so JCXZ jumps past the loop. Nothing is printed."); }
        else if (cx === 0) say("CX = 0 without JCXZ: the first LOOP makes CX = FFFFH, so it would print 65,536 stars!");
        else say("Ready.");
      }
      function say(m) { el.querySelector("#lcx").textContent = hx(cx, 4); el.querySelector("#ln").textContent = n; el.querySelector("#llog").textContent = m; }
      function step() {
        if (done) return;
        el.querySelector("#lscr").textContent += "*"; n++;
        cx = (cx - 1) & 0xFFFF;
        if (cx !== 0 && n < 120) say("Printed '*'. LOOP: CX = CX − 1 = " + cx + "; CX ≠ 0, so jump back.");
        else { done = true; say(cx === 0 ? "LOOP: CX = CX − 1 = 0, so the loop ends." : "Stopped the demo after 120 stars (CX would keep going)."); }
      }
      el.querySelector("#lstep").onclick = step;
      el.querySelector("#lrun").onclick = function () { while (!done) step(); };
      el.querySelector("#lreset").onclick = reset;
      reset();
    },

    // ------------------------------------------------ MOVSB
    movsb: function (el) {
      el.innerHTML = '<h4>REP MOVSB step by step</h4>' +
        '<div class="ctl"><select id="mdf"><option value="0">CLD (DF = 0, forward)</option><option value="1">STD (DF = 1, backward)</option></select>' +
        ' <button id="mstep">Step MOVSB</button><button class="alt" id="mreset">Reset</button></div>' +
        '<div class="regs"><div class="reg">SI = <b id="msi"></b></div><div class="reg">DI = <b id="mdi"></b></div><div class="reg">CX = <b id="mcx"></b></div></div>' +
        '<div style="margin-top:8px">Source A:</div><div class="bitrow" id="msrc"></div><div>Destination B:</div><div class="bitrow" id="mdst"></div><div class="log" id="mlog"></div>';
      var src = "HELLO", dst, si, di, cx, df;
      function reset() {
        df = +el.querySelector("#mdf").value; dst = ["?", "?", "?", "?", "?"]; cx = 5;
        si = df ? 4 : 0; di = df ? 4 : 0; draw(df ? "STD: SI and DI start at the last byte and move backward." : "CLD: SI and DI start at the first byte and move forward.");
      }
      function cells(arr, p) { return arr.map(function (c, i) { return '<div class="bit ' + (i === p ? "on" : "") + '">' + c + "</div>"; }).join(""); }
      function draw(m) {
        el.querySelector("#msrc").innerHTML = cells(src.split(""), cx ? si : -1);
        el.querySelector("#mdst").innerHTML = cells(dst, cx ? di : -1);
        el.querySelector("#msi").textContent = "A+" + si; el.querySelector("#mdi").textContent = "B+" + di; el.querySelector("#mcx").textContent = cx;
        el.querySelector("#mlog").textContent = m;
      }
      el.querySelector("#mstep").onclick = function () {
        if (!cx) return draw("CX = 0: REP stops.");
        dst[di] = src[si]; var c = src[si]; si += df ? -1 : 1; di += df ? -1 : 1; cx--;
        draw("Copied '" + c + "'. SI and DI " + (df ? "decrease" : "increase") + " by 1; CX = " + cx + ".");
      };
      el.querySelector("#mreset").onclick = reset;
      el.querySelector("#mdf").onchange = reset;
      reset();
    },

    // ------------------------------------------------ number converter
    numconv: function (el) {
      el.innerHTML = '<h4>Number converter: binary, decimal, hex</h4>' +
        '<div class="ctl"><input id="nv" value="42" size="12"> <select id="nb"><option value="10">decimal</option><option value="16">hex</option><option value="2">binary</option></select> <button id="ngo">Convert</button></div>' +
        '<div class="regs"><div class="reg">decimal <b id="nd"></b></div><div class="reg">hex <b id="nh"></b></div><div class="reg">binary <b id="nbn"></b></div><div class="reg">fits in <b id="nfit"></b></div></div>' +
        '<div class="log" id="nsteps" style="white-space:pre;margin-top:8px"></div>';
      function run() {
        var raw = el.querySelector("#nv").value.trim().replace(/[hHbB]$/, ""), base = +el.querySelector("#nb").value;
        var v = parseInt(raw, base);
        if (isNaN(v) || v < 0 || v > 4294967295) { el.querySelector("#nsteps").textContent = "Enter a positive number up to 32 bits."; return; }
        var b = v.toString(2), pad = b.length <= 8 ? 8 : (b.length <= 16 ? 16 : 32);
        while (b.length < pad) b = "0" + b;
        el.querySelector("#nd").textContent = v;
        var hs = v.toString(16).toUpperCase(); el.querySelector("#nh").textContent = (/^[A-F]/.test(hs) ? "0" : "") + hs + "H";
        el.querySelector("#nbn").textContent = b.replace(/(.{4})(?=.)/g, "$1 ") + "b";
        el.querySelector("#nfit").textContent = v <= 255 ? "8-bit (DB, AL)" : v <= 65535 ? "16-bit (DW, AX)" : "32-bit (DD, DX:AX)";
        // division steps decimal -> binary (for small numbers) and decimal -> hex
        var s = "Decimal → binary (divide by 2, read remainders bottom-up):\n", n = v, k = 0;
        if (v <= 1023) { while (n > 0 && k < 12) { s += "  " + n + " ÷ 2 = " + Math.floor(n / 2) + "  remainder " + (n % 2) + "\n"; n = Math.floor(n / 2); k++; } }
        else s += "  (shown for numbers up to 1023)\n";
        s += "Decimal → hex (divide by 16):\n"; n = v; k = 0;
        while (n > 0 && k < 9) { s += "  " + n + " ÷ 16 = " + Math.floor(n / 16) + "  remainder " + (n % 16).toString(16).toUpperCase() + "\n"; n = Math.floor(n / 16); k++; }
        el.querySelector("#nsteps").textContent = s;
      }
      el.querySelector("#ngo").onclick = run; el.querySelector("#nv").onkeydown = function (e) { if (e.key === "Enter") run(); }; run();
    },

    // ------------------------------------------------ DIV / IDIV
    divcalc: function (el) {
      el.innerHTML = '<h4>DIV and IDIV calculator</h4>' +
        '<div class="ctl"><select id="dop"><option>DIV</option><option>IDIV</option></select> <select id="dsz"><option value="8">8-bit divisor (BL)</option><option value="16">16-bit divisor (CX)</option></select></div>' +
        '<div class="ctl">dividend (decimal) <input id="dvd" value="25" size="9"> divisor <input id="dvs" value="4" size="6"> <button id="dgo">Divide</button></div>' +
        '<div class="regs" id="dregs"></div><div class="log" id="dlog"></div>';
      function run() {
        var op = el.querySelector("#dop").value, sz = +el.querySelector("#dsz").value;
        var a = parseInt(el.querySelector("#dvd").value, 10), b = parseInt(el.querySelector("#dvs").value, 10);
        var R = el.querySelector("#dregs"), L = el.querySelector("#dlog");
        if (isNaN(a) || isNaN(b)) { L.textContent = "Enter two numbers."; return; }
        var dmax = sz === 8 ? 65535 : 4294967295, smax = sz === 8 ? 255 : 65535;
        if (op === "DIV" && (a < 0 || b < 0)) { R.innerHTML = ""; L.textContent = "DIV is unsigned: use positive numbers, or choose IDIV."; return; }
        if (op === "IDIV") { dmax = sz === 8 ? 32767 : 2147483647; smax = sz === 8 ? 127 : 32767; }
        if (Math.abs(a) > dmax || Math.abs(b) > smax + (op === "IDIV" ? 1 : 0)) { R.innerHTML = ""; L.textContent = "Out of range for this size."; return; }
        if (b === 0) { R.innerHTML = ""; L.textContent = "Divide by zero: the CPU raises a divide-error interrupt (type 0)."; return; }
        var q = Math.trunc(a / b), r = a - q * b;
        var qmax = op === "DIV" ? (sz === 8 ? 255 : 65535) : (sz === 8 ? 127 : 32767), qmin = op === "DIV" ? 0 : -qmax - 1;
        if (q > qmax || q < qmin) { R.innerHTML = ""; L.textContent = "Quotient " + q + " does not fit in " + (sz === 8 ? "AL" : "AX") + ": divide-error interrupt."; return; }
        function hx(v, bits) { var m = Math.pow(2, bits); v = ((v % m) + m) % m; var s = v.toString(16).toUpperCase(); while (s.length < bits / 4) s = "0" + s; return s + "H"; }
        if (sz === 8) {
          R.innerHTML = '<div class="reg">AX (dividend) = <b>' + hx(a, 16) + '</b></div><div class="reg">BL = <b>' + hx(b, 8) + '</b></div>' +
            '<div class="reg">AL (quotient) = <b>' + hx(q, 8) + " = " + q + '</b></div><div class="reg">AH (remainder) = <b>' + hx(r, 8) + " = " + r + "</b></div>";
        } else {
          R.innerHTML = '<div class="reg">DX:AX (dividend) = <b>' + hx(Math.floor(a / 65536), 16) + ":" + hx(a, 16) + '</b></div><div class="reg">CX = <b>' + hx(b, 16) + '</b></div>' +
            '<div class="reg">AX (quotient) = <b>' + hx(q, 16) + " = " + q + '</b></div><div class="reg">DX (remainder) = <b>' + hx(r, 16) + " = " + r + "</b></div>";
        }
        L.textContent = a + " = " + b + " × " + q + " + " + r + (op === "IDIV" && r !== 0 ? "   (the remainder takes the sign of the dividend)" : "") +
          (op === "IDIV" && a < 0 ? "   Before IDIV use " + (sz === 8 ? "CBW" : "CWD") + " to sign-extend." : "") +
          (op === "DIV" ? "   Before DIV clear " + (sz === 8 ? "AH" : "DX") + " when the dividend is only " + (sz === 8 ? "AL" : "AX") + "." : "");
      }
      el.querySelector("#dgo").onclick = run; run();
    },

    // ------------------------------------------------ memory read size
    memread: function (el) {
      el.innerHTML = '<h4>How many bytes does an instruction read?</h4>' +
        '<div class="ctl">Memory after <code>MOV BX,2000H / MOV [BX],AX</code> with AX = 1234H. Choose an instruction:</div>' +
        '<div class="ctl"><button data-i="AL">MOV AL,[BX]</button><button data-i="AH">MOV AH,[BX]</button><button data-i="AX">MOV AX,[BX]</button><button data-i="CL1">MOV CL,[BX+1]</button></div>' +
        '<div class="bitrow" id="mrow"></div><div class="regs" id="mreg"></div><div class="log" id="mlog"></div>';
      var mem = [["2000H", "34H"], ["2001H", "12H"], ["2002H", "??"]];
      function show(sel, reg, val, msg) {
        el.querySelector("#mrow").innerHTML = mem.map(function (m, i) {
          return '<div style="text-align:center"><div class="bit ' + (sel.indexOf(i) >= 0 ? "on" : "") + '" style="width:64px">' + m[1] + '</div><small>' + m[0] + "</small></div>";
        }).join("");
        el.querySelector("#mreg").innerHTML = reg ? '<div class="reg">' + reg + " = <b>" + val + "</b></div>" : "";
        el.querySelector("#mlog").textContent = msg;
      }
      el.querySelectorAll("[data-i]").forEach(function (b) {
        b.onclick = function () {
          var i = b.dataset.i;
          if (i === "AL") show([0], "AL", "34H", "AL is 8-bit, so 1 byte is read from 2000H: the low byte.");
          if (i === "AH") show([0], "AH", "34H", "AH is also 8-bit: 1 byte from 2000H. It is still 34H, not 12H!");
          if (i === "AX") show([0, 1], "AX", "1234H", "AX is 16-bit: 2 bytes are read. 2000H → AL (34H), 2001H → AH (12H).");
          if (i === "CL1") show([1], "CL", "12H", "[BX+1] = 2001H, 1 byte: the high byte of the stored word.");
        };
      });
      show([], "", "", "The destination size decides how many bytes are read.");
    },

    // ------------------------------------------------ CALL / RET
    callret: function (el) {
      var prog = [
        ["0100", "MAIN: CALL DISPLAY", "call"], ["0103", "MOV AH, 4CH", "end"], ["0105", "INT 21H", "end"],
        ["0200", "DISPLAY: PUSH AX", "push"], ["0201", "MOV AH, 02H ; print", "x"], ["0203", "POP AX", "pop"], ["0204", "RET", "ret"]];
      el.innerHTML = '<h4>CALL and RET use the stack</h4>' +
        '<div class="ctl"><label><input type="checkbox" id="cbug"> make the mistake: forget POP AX</label> <button id="cstep">Step</button><button class="alt" id="creset">Reset</button></div>' +
        '<div style="display:flex;gap:24px;flex-wrap:wrap"><div class="screen" id="clist" style="min-width:300px"></div>' +
        '<div><div class="regs"><div class="reg">IP = <b id="cip"></b></div><div class="reg">SP = <b id="csp"></b></div></div><div class="stackview" id="cst"></div></div></div>' +
        '<div class="log" id="clog"></div>';
      var pc, sp, st, done;
      function reset() { pc = 0; sp = 0x100; st = []; done = false; draw("Ready. IP points at CALL DISPLAY."); }
      function lines() { return prog.filter(function (p) { return !(el.querySelector("#cbug").checked && p[2] === "pop"); }); }
      function draw(m) {
        var L = lines();
        el.querySelector("#clist").innerHTML = L.map(function (p, i) { return (i === pc && !done ? "▶ " : "  ") + p[0] + "  " + p[1]; }).join("\n");
        el.querySelector("#cip").textContent = done ? "-" : L[pc][0] + "H";
        el.querySelector("#csp").textContent = sp.toString(16).toUpperCase().padStart(4, "0") + "H";
        el.querySelector("#cst").innerHTML = st.map(function (v, i) { return '<div class="' + (i === st.length - 1 ? "top" : "") + '">' + v + "</div>"; }).join("");
        el.querySelector("#clog").textContent = m;
      }
      function step() {
        if (done) return;
        var L = lines(), p = L[pc];
        if (p[2] === "call") { st.push("ret addr 0103H"); sp -= 2; pc = L.findIndex(function (q) { return q[0] === "0200"; }); draw("CALL: push return address 0103H (SP − 2), then jump to DISPLAY."); }
        else if (p[2] === "push") { st.push("AX"); sp -= 2; pc++; draw("PUSH AX: AX goes on top of the return address."); }
        else if (p[2] === "pop") { st.pop(); sp += 2; pc++; draw("POP AX: AX restored; the return address is on top again."); }
        else if (p[2] === "ret") {
          var top = st.pop(); sp += 2;
          if (top === "ret addr 0103H") { pc = L.findIndex(function (q) { return q[0] === "0103"; }); draw("RET: pop 0103H into IP and continue after the CALL. Correct!"); }
          else { done = true; draw("RET popped the saved AX value into IP instead of 0103H. The program jumps to a garbage address and crashes."); }
        }
        else if (p[2] === "end") { if (p[0] === "0105") { done = true; draw("Program ended normally."); } else { pc++; draw("Back in MAIN."); } }
        else { pc++; draw("Procedure body runs."); }
      }
      el.querySelector("#cstep").onclick = step;
      el.querySelector("#creset").onclick = reset;
      el.querySelector("#cbug").onchange = reset;
      reset();
    },

    // ------------------------------------------------ ASCII / case
    ascii: function (el) {
      el.innerHTML = '<h4>Character ↔ ASCII code</h4>' +
        '<div class="ctl">Type a character: <input id="ac" value="a" size="3" maxlength="1"></div>' +
        '<div class="regs"><div class="reg">AL = <b id="ahex"></b></div><div class="reg">binary <b id="abin"></b></div><div class="reg">AL − 20H = <b id="aup"></b></div><div class="reg">AL + 20H = <b id="alo"></b></div><div class="reg">AL − 30H = <b id="anum"></b></div></div>';
      function upd() {
        var c = el.querySelector("#ac").value || " ", v = c.charCodeAt(0) & 255;
        el.querySelector("#ahex").textContent = hx(v, 2) + " ('" + c + "')";
        el.querySelector("#abin").textContent = bin8(v);
        el.querySelector("#aup").textContent = "'" + String.fromCharCode((v - 0x20) & 255) + "'";
        el.querySelector("#alo").textContent = "'" + String.fromCharCode((v + 0x20) & 255) + "'";
        el.querySelector("#anum").textContent = (v >= 48 && v <= 57) ? (v - 48) + " (a number)" : "not a digit";
      }
      el.querySelector("#ac").oninput = upd; upd();
    }
  };
  document.querySelectorAll(".demo[data-demo]").forEach(function (el) { var f = D[el.dataset.demo]; if (f) f(el); });
};
