(function () {
  "use strict";
  var Y = window.YALIN;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- זמן בישראל ---------- */
  function nowIL() {
    var parts = {};
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hour12: false
    }).formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var date = new Date(+parts.year, +parts.month - 1, +parts.day);
    return { date: date, day: date.getDay(), minutes: (+parts.hour % 24) * 60 + (+parts.minute) };
  }
  function toMin(t) { var a = t.split(":"); return +a[0] * 60 + +a[1]; }
  function fmtDate(d) { return d.getDate() + "." + (d.getMonth() + 1); }
  function fullDate(d) { return d.getDate() + "." + (d.getMonth() + 1) + "." + d.getFullYear(); }

  /* ---------- קישורים ---------- */
  var waBase = "https://wa.me/" + Y.whatsapp;
  var waHello = waBase + "?text=" + encodeURIComponent("היי ילין, יש לי שאלה על השיעורים 🌿");
  $("#topWa").href = waHello;
  $("#endWa").href = waHello;
  $("#footPhone").href = "tel:" + Y.phone.replace(/-/g, "");
  $("#footPhone").textContent = Y.phone;
  $("#footIg").href = "https://www.instagram.com/" + Y.instagram + "/";
  $("#payNow").href = Y.payLink;
  $("#payNow").textContent = "לתשלום ב" + Y.payName;
  $("#payTitle").textContent = Y.payName + " עכשיו";
  $('input[name="pay"][value="פייבוקס"]').value = Y.payName;

  /* ---------- מחירון ---------- */
  $("#priceList").innerHTML = Y.prices.map(function (p) {
    return '<div class="price' + (p.best ? " price--best" : "") + '">' +
      (p.best ? '<span class="price__tag">הכי משתלם</span>' : "") +
      "<div><h3>" + p.title + "</h3><p>" + p.note + "</p></div>" +
      '<div class="price__num"><b>' + p.price + ' ₪</b><small>' + p.unit + "</small></div></div>";
  }).join("");

  /* ---------- לו"ז ---------- */
  var now = nowIL();
  var chips = $("#dayChips"), track = $("#dayTrack");
  var chipHtml = "", panelHtml = "";
  for (var d = 0; d < 7; d++) {
    var list = Y.classes.filter(function (c) { return c.day === d; });
    var isToday = d === now.day;
    var onDemand = Y.onDemandDays.indexOf(d) > -1;
    chipHtml += '<button class="chip' + (isToday ? " is-today" : "") + (list.length ? "" : " is-empty") +
      '" role="tab" data-day="' + d + '" aria-selected="false"><b>' + Y.short[d] + "</b><small>" +
      (isToday ? "היום" : (list.length === 1 ? "1 שיעור" : list.length ? list.length + " שיעורים" : onDemand ? "לפי ביקוש" : "אין")) + "</small></button>";

    panelHtml += '<div class="daypanel" data-day="' + d + '" role="tabpanel"><p class="daypanel__title">יום ' + Y.days[d] + "</p>";
    if (list.length) {
      panelHtml += list.map(function (c) {
        return '<article class="class"><div class="class__time">' + c.time + "</div>" +
          '<div class="class__name">' + c.style + "</div>" +
          '<div class="class__meta">' + Y.duration + " · עד " + Y.maxPeople + " משתתפים</div>" +
          '<button class="btn btn--main" data-book="' + Y.classes.indexOf(c) + '">שריון מקום</button></article>';
      }).join("");
    } else {
      panelHtml += '<div class="empty"><p>' + (onDemand ? "ביום " + Y.days[d] + " שיעורים נפתחים לפי ביקוש." : "אין שיעורים ביום הזה.") + "</p>" +
        '<a class="btn btn--ghost" target="_blank" rel="noopener" href="' + waBase + "?text=" +
        encodeURIComponent("היי ילין, אשמח לשיעור ביום " + Y.days[d] + " 🌿") + '">לבקש שיעור בוואטסאפ</a></div>';
    }
    panelHtml += "</div>";
  }
  chips.innerHTML = chipHtml;
  track.innerHTML = panelHtml;
  var panels = $$(".daypanel", track);

  function setActive(d) {
    $$(".chip", chips).forEach(function (c) { c.setAttribute("aria-selected", +c.dataset.day === d ? "true" : "false"); });
  }
  function goTo(d, smooth) {
    var p = panels[d], pr = p.getBoundingClientRect(), tr = track.getBoundingClientRect();
    track.scrollBy({ left: (pr.left + pr.width / 2) - (tr.left + tr.width / 2), behavior: smooth ? "smooth" : "auto" });
    setActive(d);
  }
  chips.addEventListener("click", function (e) {
    var c = e.target.closest(".chip"); if (c) goTo(+c.dataset.day, true);
  });
  var ticking = false;
  track.addEventListener("scroll", function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var tr = track.getBoundingClientRect(), mid = tr.left + tr.width / 2, best = 0, bestDist = 1e9;
      panels.forEach(function (p, i) {
        var r = p.getBoundingClientRect(), dist = Math.abs(r.left + r.width / 2 - mid);
        if (dist < bestDist) { bestDist = dist; best = i; }
      });
      setActive(best);
      $("#swipeHint").style.opacity = "0";
    });
  }, { passive: true });
  goTo(now.day, false);
  window.addEventListener("load", function () { goTo(now.day, false); });

  /* ---------- השיעורים הקרובים ---------- */
  function upcoming() {
    var out = [];
    for (var i = 0; i < 8; i++) {
      var date = new Date(now.date.getFullYear(), now.date.getMonth(), now.date.getDate() + i);
      Y.classes.forEach(function (c, idx) {
        if (c.day !== date.getDay()) return;
        if (i === 0 && toMin(c.time) <= now.minutes) return;
        out.push({ idx: idx, c: c, date: date, i: i });
      });
    }
    return out.sort(function (a, b) { return a.i - b.i || toMin(a.c.time) - toMin(b.c.time); }).slice(0, 9);
  }
  function nextOf(idx) { return upcoming().filter(function (o) { return o.idx === idx; })[0]; }
  function whenText(o) {
    var dayWord = o.i === 0 ? "היום" : o.i === 1 ? "מחר" : "יום " + Y.days[o.c.day];
    return dayWord + ", " + fmtDate(o.date) + " בשעה " + o.c.time;
  }

  /* ---------- תוכן הצהרת הבריאות ----------
     השאלון הרפואי מבוסס על טופס הצהרת הבריאות שבתקנות מכוני כושר (2015), כמו טופס ה-PDF מ-23.11.2026 */
  var MED = [
    "רופא אמר לי שיש לי מחלת לב",
    "יש לי כאבים בחזה במנוחה",
    "יש לי כאבים בחזה בפעילות של היום-יום",
    "יש לי כאבים בחזה בזמן פעילות גופנית",
    "בשנה האחרונה איבדתי שיווי משקל בגלל סחרחורת (לא כולל סחרחורת מנשימה מהירה בזמן מאמץ)",
    "בשנה האחרונה איבדתי את ההכרה",
    "רופא אבחן אצלי אסתמה, ובשלושת החודשים האחרונים נזקקתי לטיפול תרופתי",
    "רופא אבחן אצלי אסתמה, ובשלושת החודשים האחרונים היו לי קוצר נשימה או צפצופים",
    "קרוב משפחה מדרגה ראשונה (הורה, אח או אחות, ילד) נפטר ממחלת לב",
    "קרוב משפחה מדרגה ראשונה נפטר ממוות פתאומי בגיל צעיר (גבר לפני גיל 55, אישה לפני גיל 65)",
    "בחמש השנים האחרונות רופא אמר לי לעשות פעילות גופנית רק בהשגחה רפואית",
    "יש לי מחלה קבועה (כרונית) אחרת שעלולה למנוע או להגביל פעילות גופנית",
    "אני בהריון, וההריון הזה או הריון קודם הוגדרו הריון בסיכון"
  ];
  var YOGA = [
    "פציעה, כאב קבוע או ניתוח בשנה האחרונה",
    "פריצת דיסק, בלט או בעיה אחרת בעמוד השדרה",
    "לחץ דם גבוה או נמוך",
    "סוכרת",
    "אפילפסיה",
    "אוסטאופורוזיס (דלדול עצם)",
    "גלאוקומה, ניתוק רשתית, או ניתוח עיניים בחצי השנה האחרונה",
    "הריון כעת, או לידה בששת החודשים האחרונים",
    "תרופות קבועות שכדאי שאדע עליהן"
  ];
  var AREAS = ["צוואר", "כתפיים", "מרפקים או פרקי ידיים", "גב עליון", "גב תחתון", "אגן או ירכיים", "ברכיים", "קרסוליים"];
  var DECL = [
    "קראתי את השאלון ומילאתי אותו בעצמי. הפרטים שמסרתי על מצבי הבריאותי, בעבר ובהווה, מלאים ונכונים.",
    "אעדכן את ילין לפני השיעור על כל שינוי במצב הבריאותי, פציעה חדשה או הריון.",
    "ידוע לי שיוגה היא פעילות גופנית. אתרגל בקצב שלי, אקשיב לגוף, ואעצור ואגיד לילין כשמשהו כואב או לא מרגיש נכון.",
    "בכל שינוי במצבי הרפואי אתייעץ עם רופא לגבי המשך התרגול.",
    "ידוע לי שבעוד שנתיים מיום החתימה אמלא הצהרת בריאות חדשה."
  ];
  function checkList(arr, name) {
    return arr.map(function (t, i) {
      return '<label class="q"><input type="checkbox" name="' + name + '" value="' + i + '"><span>' + esc(t) + "</span></label>";
    }).join("");
  }
  $("#medList").innerHTML = checkList(MED, "med");
  $("#yogaList").innerHTML = checkList(YOGA, "yoga");
  $("#areaList").innerHTML = AREAS.map(function (t, i) {
    return '<label><input type="checkbox" name="area" value="' + i + '"><span>' + t + "</span></label>";
  }).join("");
  $("#declList").innerHTML = DECL.map(function (t) { return "<li>" + t + "</li>"; }).join("");

  function picked(name) { return $$('input[name="' + name + '"]:checked').map(function (x) { return +x.value; }); }

  $("#medList").addEventListener("change", function () {
    var any = picked("med").length > 0;
    $("#medNote").hidden = !any;
    $("#medNoneWrap").hidden = any;
    if (any) $("#medNone").checked = false;
  });
  $("#yogaList").addEventListener("change", function () {
    var y = picked("yoga");
    $("#areaWrap").hidden = y.indexOf(0) < 0;
    $("#detailWrap").hidden = y.length === 0;
  });

  function age() {
    var v = $("#fBirth").value; if (!v) return null;
    var b = new Date(v + "T00:00:00"), a = now.date.getFullYear() - b.getFullYear();
    var m = now.date.getMonth() - b.getMonth();
    if (m < 0 || (m === 0 && now.date.getDate() < b.getDate())) a--;
    return a;
  }
  function isMinor() { var a = age(); return a !== null && a < 18; }

  /* ---------- חלון ההרשמה ---------- */
  var sheet = $("#sheet"), step = 1, chosen = null, history = [];
  var steps = $$(".step", sheet);
  function needDecl() { return radio("hasDecl") === "לא"; }
  function dotsFor(n) {
    var total = needDecl() ? 7 : 3;
    var pos = needDecl() ? Math.min(n, 7) : (n <= 2 ? n : 3);
    $("#stepDots").innerHTML = Array.apply(null, Array(total)).map(function (_, i) { return '<i class="' + (i < pos ? "on" : "") + '"></i>'; }).join("");
  }

  function show(n, back) {
    if (!back && n !== step) history.push(step);
    step = n;
    steps.forEach(function (s) { s.classList.toggle("is-on", +s.dataset.step === n); });
    dotsFor(n);
    $("#sheetBack").hidden = n === 1 || n === 8;
    $(".sheet__body", sheet).scrollTop = 0;
    if (n === 6) { prepSign(); }
  }
  function open(idx) {
    renderPick();
    history = [];
    sheet.classList.add("is-open");
    sheet.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    step = 0;
    if (idx != null && nextOf(idx)) { choose(nextOf(idx)); } else { show(1); }
  }
  function close() {
    sheet.classList.remove("is-open");
    sheet.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  function choose(o) {
    chosen = o;
    $("#chosenLine").textContent = o.c.style + " · " + whenText(o);
    show(2);
  }
  function renderPick() {
    var u = upcoming();
    $("#pickList").innerHTML = u.map(function (o, k) {
      return '<button type="button" data-k="' + k + '"><span><b>' + o.c.style + "</b><small>" +
        (o.i === 0 ? "היום" : o.i === 1 ? "מחר" : "יום " + Y.days[o.c.day]) + ", " + fmtDate(o.date) +
        "</small></span><em>" + o.c.time + "</em></button>";
    }).join("");
    $$("#pickList button").forEach(function (b) {
      b.addEventListener("click", function () { choose(u[+b.dataset.k]); });
    });
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-book]");
    if (b) { e.preventDefault(); open(b.dataset.book === "" ? null : +b.dataset.book); return; }
    if (e.target.closest("[data-close]")) { close(); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && sheet.classList.contains("is-open")) close(); });
  $("#sheetBack").addEventListener("click", function () { if (history.length) show(history.pop(), true); });

  function radio(name) { var r = $('input[name="' + name + '"]:checked'); return r ? r.value : ""; }
  function err(n, msg) { $("#err" + n).textContent = msg; return false; }
  function digits(v) { return v.replace(/\D/g, ""); }

  $$("[data-next]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (step === 2) {
        if (!$("#fName").value.trim()) return err(2, "חסר שם מלא");
        if (digits($("#fPhone").value).length < 9) return err(2, "נראה שחסרה ספרה במספר הטלפון");
        err(2, "");
        if (needDecl()) show(3); else toPay();
      } else if (step === 3) {
        var a = age();
        if (a === null || a < 5 || a > 100) return err(3, "חסר תאריך לידה");
        if (!$("#fEmName").value.trim()) return err(3, "חסר איש קשר לשעת חירום");
        if (digits($("#fEmPhone").value).length < 9) return err(3, "חסר הטלפון של איש הקשר לחירום");
        err(3, ""); show(4);
      } else if (step === 4) {
        if (!picked("med").length && !$("#medNone").checked) return err(4, "מסמנים משפט שנכון לגביך, או את התיבה שאף אחד לא נכון");
        err(4, ""); show(5);
      } else if (step === 5) {
        if (picked("yoga").length && !$("#fDetail").value.trim()) return err(5, "ספרו לי בכמה מילים על מה שסימנתם, כדי שאדע להתאים לכם את התרגול");
        err(5, ""); show(6);
      } else if (step === 6) {
        if (isMinor()) {
          if (!$("#fParent").value.trim()) return err(6, "חסר שם ההורה");
          if (digits($("#fParentPhone").value).length < 9) return err(6, "חסר הטלפון של ההורה");
        }
        if (!$("#fDecl").checked) return err(6, "צריך לסמן שקראתם ואישרתם את ההצהרה");
        if (!hasInk) return err(6, "חסרה חתימה באצבע");
        err(6, ""); signedAt = new Date(); toPay();
      }
    });
  });

  function toPay() {
    var first = radio("first") === "כן";
    $("#priceLine").textContent = first
      ? "שיעור מתוך " + Y.introCount + " הראשונים: " + Y.introPrice + " ₪"
      : "עד השיעור ה-" + Y.introCount + " " + Y.introPrice + " ₪, אחר כך " + Y.singlePrice + " ₪ לשיעור, או מתוך המנוי שלך";
    show(7); buildMsg();
  }

  /* ---------- חתימה באצבע ---------- */
  var pad = $("#signPad"), ctx = pad.getContext("2d"), hasInk = false, drawing = false, signedAt = null, padW = 0;
  function prepSign() {
    var minor = isMinor();
    $("#minorWrap").hidden = !minor;
    $("#signLabel").textContent = minor ? "חתימת ההורה באצבע" : "חתימה באצבע";
    $("#declLabel").textContent = minor
      ? "אני ההורה. קראתי את הטופס ואת התשובות, ואני מסכים/ה שהילד או הילדה שלי ישתתפו בשיעורי היוגה של ילין."
      : "קראתי, ואני מצהיר/ה שכל מה שכתוב כאן נכון.";
    var r = pad.getBoundingClientRect();
    if (r.width && r.width !== padW) sizePad();
  }
  function sizePad() {
    var r = pad.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if (!r.width) return;
    padW = r.width;
    pad.width = r.width * dpr; pad.height = r.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#1f4e6b";
    hasInk = false;
    $("#signDate").textContent = "תאריך: " + fullDate(now.date);
  }
  function pt(e) { var r = pad.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  pad.addEventListener("pointerdown", function (e) { drawing = true; pad.setPointerCapture(e.pointerId); var p = pt(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); });
  pad.addEventListener("pointermove", function (e) { if (!drawing) return; var p = pt(e); ctx.lineTo(p.x, p.y); ctx.stroke(); hasInk = true; });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (t) { pad.addEventListener(t, function () { drawing = false; }); });
  $("#signClear").addEventListener("click", function () { padW = 0; sizePad(); });

  /* קישור ישיר: /book או ?book=1 פותח את קביעת השיעור */
  if (/[?&]book=1/.test(location.search) || location.hash === "#book") open(null);

  /* ---------- שליחה בוואטסאפ ---------- */
  function buildMsg() {
    // כל שורה מתחילה במילה בעברית, כדי שההודעה תוצג נכון בוואטסאפ
    var lines = [
      "היי ילין, אני רוצה לשריין מקום בשיעור 🌿",
      "שיעור: " + chosen.c.style,
      "מתי: " + whenText(chosen),
      "שם: " + $("#fName").value.trim(),
      "טלפון: " + $("#fPhone").value.trim(),
      "פעם ראשונה אצלך: " + radio("first")
    ];
    if (needDecl()) {
      var med = picked("med"), yoga = picked("yoga");
      lines.push("הצהרת בריאות: מילאתי וחתמתי באתר, ואשלח לך את הטופס החתום");
      lines.push("שאלון רפואי: " + (med.length ? (med.length === 1 ? "סימנתי משפט אחד" : "סימנתי " + med.length + " משפטים") + ", אביא אישור רופא" : "אף משפט לא נכון לגביי"));
      lines.push("חשוב שתדעי: " + (yoga.length ? yoga.map(function (i) { return YOGA[i]; }).join("; ") : "אין"));
      if (isMinor()) lines.push("הורה: " + $("#fParent").value.trim() + ", " + $("#fParentPhone").value.trim());
    } else {
      lines.push("הצהרת בריאות: כבר מילאתי בעבר");
    }
    lines.push("תשלום: " + radio("pay"));
    $("#sendBtn").href = waBase + "?text=" + encodeURIComponent(lines.join("\n"));
  }
  $$('input[name="pay"]').forEach(function (r) { r.addEventListener("change", buildMsg); });
  // קישור רגיל ולא window.open, כדי שלא ייחסם בטלפון
  $("#sendBtn").addEventListener("click", function () {
    buildMsg();
    $("#payNow").hidden = radio("pay") !== Y.payName;
    $("#declSend").hidden = !needDecl();
    if (needDecl()) makeDeclImage();
    setTimeout(function () { show(8); }, 300);
  });

  /* ---------- הצהרה חתומה כתמונה, לשליחה לילין ---------- */
  var declFile = null;
  function makeDeclImage() {
    var shareBtn = $("#shareDecl");
    shareBtn.disabled = true; shareBtn.textContent = "רגע, מכינה את הטופס...";
    var go = function () {
      var W = 1080, P = 70, cv = document.createElement("canvas"), c = cv.getContext("2d");
      cv.width = W; cv.height = 5200;
      c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, cv.height);
      c.direction = "rtl"; c.textAlign = "right"; c.textBaseline = "top";
      var y = P, X = W - P, maxW = W - P * 2;
      function font(px, w) { c.font = (w || 400) + " " + px + "px Assistant, Arial, sans-serif"; }
      function wrap(text, px, w, color, gap) {
        font(px, w); c.fillStyle = color || "#1d3346";
        var words = String(text).split(" "), line = "";
        words.forEach(function (wd) {
          var t = line ? line + " " + wd : wd;
          if (c.measureText(t).width > maxW && line) { c.fillText(line, X, y); y += px * 1.45; line = wd; } else line = t;
        });
        if (line) { c.fillText(line, X, y); y += px * 1.45; }
        y += gap || 0;
      }
      function head(t) { y += 18; c.fillStyle = "#1f4e6b"; c.fillRect(P, y + 46, maxW, 2); wrap(t, 34, 700, "#1f4e6b", 22); }
      var med = picked("med"), yoga = picked("yoga"), areas = picked("area");
      wrap("הצהרת בריאות והסכמה להשתתפות בשיעורי יוגה", 44, 700, "#1f4e6b", 4);
      wrap(Y.brand + " · " + Y.phone + " · נחתם באתר ב-" + fullDate(now.date) + " בשעה " + String(signedAt.getHours()).padStart(2, "0") + ":" + String(signedAt.getMinutes()).padStart(2, "0"), 26, 400, "#5a7183", 8);
      head("פרטים אישיים");
      [["שם מלא", $("#fName").value.trim()], ["טלפון", $("#fPhone").value.trim()],
       ["תאריך לידה", fullDate(new Date($("#fBirth").value + "T00:00:00")) + " (גיל " + age() + ")"],
       ["איש קשר לחירום", $("#fEmName").value.trim() + ", " + $("#fEmPhone").value.trim()],
       ["ניסיון ביוגה", radio("exp")]].forEach(function (r) { wrap(r[0] + ": " + r[1], 30, 400); });
      head("שאלון רפואי");
      MED.forEach(function (q, i) { var on = med.indexOf(i) > -1; wrap((on ? "כן" : "לא") + " · " + q, 27, on ? 700 : 400, on ? "#b0473a" : "#1d3346", 4); });
      if (med.length) wrap("סומן לפחות משפט אחד: נדרש אישור רופא לפני השיעור הראשון.", 28, 700, "#b0473a", 4);
      head("מה עוד חשוב שאדע בתרגול");
      YOGA.forEach(function (q, i) { var on = yoga.indexOf(i) > -1; wrap((on ? "כן" : "לא") + " · " + q, 27, on ? 700 : 400, on ? "#8a4f3c" : "#1d3346", 4); });
      if (areas.length) wrap("איפה הפציעה או הכאב: " + areas.map(function (i) { return AREAS[i]; }).join(", "), 28, 400);
      if ($("#fDetail").value.trim()) wrap("פירוט: " + $("#fDetail").value.trim(), 28, 400);
      wrap("מגע בתרגול: " + radio("touch"), 28, 400);
      head("הצהרה");
      DECL.forEach(function (t) { wrap("• " + t, 27, 400, "#1d3346", 4); });
      if (isMinor()) {
        head("הסכמת הורה (משתתף/ת מתחת לגיל 18)");
        wrap("שם ההורה: " + $("#fParent").value.trim() + " · טלפון: " + $("#fParentPhone").value.trim(), 28, 400);
        wrap("ההורה קרא/ה את הטופס ואת התשובות, ומסכים/ה להשתתפות בשיעורי היוגה של ילין.", 27, 400);
      }
      y += 16;
      wrap(isMinor() ? "חתימת ההורה:" : "חתימה:", 30, 700);
      var sh = Math.round(maxW * pad.height / pad.width);
      c.strokeStyle = "#cfdbe2"; c.lineWidth = 2; c.strokeRect(P, y, maxW, sh);
      c.drawImage(pad, P, y, maxW, sh); y += sh + 20;
      wrap("נשלח מהאתר של " + Y.brand + ". האתר עצמו לא שומר את הפרטים.", 22, 400, "#5a7183");
      var out = document.createElement("canvas"); out.width = W; out.height = Math.ceil(y + P);
      out.getContext("2d").drawImage(cv, 0, 0);
      out.toBlob(function (blob) {
        var nm = "הצהרת-בריאות-" + $("#fName").value.trim().replace(/\s+/g, "-") + ".png";
        declFile = new File([blob], nm, { type: "image/png" });
        var dl = $("#dlDecl"); dl.href = URL.createObjectURL(blob); dl.download = nm;
        var canShare = navigator.canShare && navigator.canShare({ files: [declFile] });
        shareBtn.hidden = !canShare; dl.hidden = !!canShare;
        shareBtn.disabled = false; shareBtn.textContent = "שליחת ההצהרה החתומה לילין";
        $("#shareFine").textContent = canShare ? "נפתח חלון שיתוף. בוחרים וואטסאפ, ואז את ילין." : "שומרים את התמונה ושולחים אותה לילין בוואטסאפ.";
      }, "image/png");
    };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go);
  }
  $("#shareDecl").addEventListener("click", function () {
    if (!declFile) return;
    navigator.share({ files: [declFile], title: "הצהרת בריאות", text: "הצהרת הבריאות החתומה שלי ל" + Y.brand })
      .then(function () { $("#shareFine").textContent = "נשלח. תודה! 🌿"; })
      .catch(function () { $("#dlDecl").hidden = false; });
  });
})();
