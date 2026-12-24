/*
 * الهيدر والتذييل وزر «سجّل الآن» وأزرار المشاركة وربط بيانات data/site.json.
 * أي قيمة فارغة في site.json تُبقي عنصرها مخفياً (العناصر تبدأ بالسمة hidden).
 */
(function () {
  "use strict";

  var NAV = [
    ["index.html", "الرئيسية"],
    ["news.html", "الأخبار"],
    ["about.html", "عن المسابقة"],
    ["fields.html", "المجالات"],
    ["stages.html", "المراحل والمواعيد"],
    ["prizes.html", "الجوائز"],
    ["terms.html", "الشروط العامة"],
    ["how.html", "كيف أشارك"],
    ["media.html", "الفريق الإعلامي"],
    ["faq.html", "أسئلة شائعة"],
    ["contact.html", "تواصل معنا"]
  ];

  var ICON = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5.1 5.2-1.4A9.9 9.9 0 1 0 12.04 2zm0 18.1c-1.5 0-3-.4-4.3-1.2l-.3-.2-3.1.8.8-3-.2-.3a8.2 8.2 0 1 1 7.1 3.9zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1.1 2.7.1.2 1.9 2.9 4.6 4 1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.5-.3z"/></svg>'
  };

  var DATA = {};

  /* ---------- أدوات ---------- */
  function get(path) {
    return String(path).split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, DATA);
  }
  function filled(v) {
    if (v == null) return false;
    var s = String(v).trim();
    return s !== "" && s.indexOf("يُستكمل") === -1 && s.indexOf("يستكمل") === -1;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function digits(s) { return String(s).replace(/[^\d]/g, ""); }
  function waNumber(s) {
    var d = digits(s);
    if (d.indexOf("00") === 0) d = d.slice(2);
    if (d.length === 8) d = "968" + d; // رقم عماني محلي من 8 خانات
    return d;
  }
  function parseDate(s) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s || "").trim());
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function fmtDate(s) {
    var d = parseDate(s);
    if (!d) return String(s);
    try {
      return new Intl.DateTimeFormat("ar-OM-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }).format(d);
    } catch (e) { return String(s); }
  }
  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function daysBetween(a, b) { return Math.round((b - a) / 86400000); }
  function daysWord(n) {
    if (n === 1) return "يوم واحد";
    if (n === 2) return "يومان";
    if (n >= 3 && n <= 10) return n + " أيام";
    return n + " يوماً";
  }

  function registerHref() {
    var url = get("registration.url");
    return filled(url) ? url : "how.html#register";
  }
  function registerAttrs() {
    return filled(get("registration.url")) ? ' target="_blank" rel="noopener"' : "";
  }
  function shareHref(anchor, title) {
    var url = location.href.split("#")[0] + (anchor ? "#" + anchor : "");
    var text = (title || document.title) + "\n" + url;
    return "https://wa.me/?text=" + encodeURIComponent(text);
  }

  /* ---------- الهيدر ---------- */
  function renderHeader() {
    var host = document.getElementById("site-header");
    if (!host) return;
    var page = location.pathname.split("/").pop() || "index.html";
    var links = NAV.map(function (n, i) {
      var cur = n[0] === page ? ' aria-current="page"' : "";
      return '<li style="--i:' + i + '"><a href="' + n[0] + '"' + cur + ">" + n[1] + "</a></li>";
    }).join("");

    host.className = "site-header";
    host.innerHTML =
      '<div class="container header-inner">' +
        '<a class="brand" href="index.html">' +
          '<span class="brand-logos" data-logos></span>' +
          '<span class="brand-text"><span class="brand-title">مسابقة الأندية للإبداع الثقافي</span>' +
          '<span class="brand-sub" data-text="org.name">اللجنة الشبابية بنادي نزوى</span></span>' +
        "</a>" +
        '<a class="btn btn-primary btn-sm header-cta js-register" href="how.html#register">' + ICON.pen + "سجّل الآن</a>" +
        '<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="القائمة">' + ICON.menu + "</button>" +
      "</div>" +
      '<nav class="site-nav" id="site-nav" data-open="false" aria-label="القائمة الرئيسية"><ul class="container">' + links + "</ul></nav>";

    var btn = host.querySelector(".menu-toggle");
    var nav = host.querySelector(".site-nav");
    btn.addEventListener("click", function () {
      var open = nav.getAttribute("data-open") !== "true";
      nav.setAttribute("data-open", String(open));
      btn.setAttribute("aria-expanded", String(open));
      btn.innerHTML = open ? ICON.close : ICON.menu;
    });
  }

  /* ---------- التذييل ---------- */
  function renderFooter() {
    var host = document.getElementById("site-footer");
    if (!host) return;
    host.className = "site-footer";
    host.innerHTML =
      '<div class="container">' +
        '<div class="footer-grid">' +
          "<div>" +
            '<div class="footer-title" data-text="org.name">اللجنة الشبابية بنادي نزوى الرياضي الثقافي</div>' +
            "<p>مسابقة الأندية للإبداع الثقافي 2026 / 2027م — مبادرة وطنية تنظمها وزارة الثقافة والرياضة والشباب.</p>" +
            '<p data-show-if="ministryAccounts" hidden>حسابات الوزارة: <span data-ministry></span></p>' +
          "</div>" +
          "<div>" +
            '<ul class="footer-links">' +
              NAV.map(function (n) { return '<li><a href="' + n[0] + '">' + n[1] + "</a></li>"; }).join("") +
            "</ul>" +
          "</div>" +
        "</div>" +
        '<p class="footer-source">المحتوى مأخوذ من دليل المسابقة الصادر عن وزارة الثقافة والرياضة والشباب، والمرجع عند الاختلاف هو الدليل الرسمي.</p>' +
      "</div>";
  }

  /* ---------- الشريط السفلي للهاتف ---------- */
  function renderBottomBar() {
    var bar = document.createElement("div");
    bar.className = "bottom-bar";
    bar.innerHTML =
      '<a class="btn btn-primary js-register" href="how.html#register">' + ICON.pen + "سجّل الآن</a>" +
      '<a class="btn btn-wa js-share" href="#" aria-label="شارك الصفحة عبر واتساب" target="_blank" rel="noopener">' + ICON.wa + "شارك</a>";
    document.body.appendChild(bar);
    var setPad = function () {
      var visible = getComputedStyle(bar).display !== "none";
      document.documentElement.style.setProperty("--bar-h", visible ? bar.offsetHeight + "px" : "0px");
    };
    setPad();
    window.addEventListener("resize", setPad);
  }

  /* ---------- الشعارات ---------- */
  function renderLogos() {
    var logos = get("logos") || {};
    document.querySelectorAll("[data-logos]").forEach(function (box) {
      box.innerHTML = "";
      ["club", "committee"].forEach(function (k) { addImg(box, logos[k], k === "club" ? "شعار النادي" : "شعار اللجنة الشبابية"); });
    });
    document.querySelectorAll("[data-logo]").forEach(function (el) {
      var k = el.getAttribute("data-logo");
      addImg(el, logos[k], el.getAttribute("data-alt") || "", true);
    });
  }
  function addImg(box, src, alt, revealParent) {
    if (!filled(src)) return;
    var img = new Image();
    img.alt = alt;
    img.onload = function () {
      box.appendChild(img);
      if (revealParent) {
        box.hidden = false;
        var group = box.closest("[data-logo-group]");
        if (group) group.hidden = false;
      }
    };
    img.src = src; // إن لم يوجد الملف لا يظهر شيء
  }

  /* ---------- ربط البيانات ---------- */
  function bindData() {
    document.querySelectorAll("[data-text]").forEach(function (el) {
      var v = get(el.getAttribute("data-text"));
      if (filled(v)) el.textContent = v;
    });

    document.querySelectorAll("[data-show-if]").forEach(function (el) {
      var keys = el.getAttribute("data-show-if").split("|");
      var ok = keys.some(function (k) {
        var v = get(k.trim());
        return Array.isArray(v) ? v.some(filled) : filled(v);
      });
      el.hidden = !ok;
    });

    document.querySelectorAll("[data-link]").forEach(function (el) {
      var v = get(el.getAttribute("data-link"));
      if (!filled(v)) return;
      var type = el.getAttribute("data-link-type") || "url";
      if (type === "tel") el.href = "tel:" + String(v).replace(/[^\d+]/g, "");
      else if (type === "mailto") el.href = "mailto:" + String(v).trim();
      else if (type === "wa") el.href = "https://wa.me/" + waNumber(v);
      else el.href = String(v).trim();
      if (type === "url" || type === "wa") { el.target = "_blank"; el.rel = "noopener"; }
    });

    document.querySelectorAll("[data-date]").forEach(function (el) {
      var v = get(el.getAttribute("data-date"));
      if (filled(v)) el.textContent = fmtDate(v);
    });

    document.querySelectorAll("[data-ministry]").forEach(function (el) {
      el.innerHTML = (get("ministryAccounts") || []).filter(filled)
        .map(function (a) { return '<span class="ltr">' + esc(a) + "</span>"; }).join(" و ");
    });

    // رابط فريق الإعلام: نص + رابط اختياري
    document.querySelectorAll("[data-media-contact]").forEach(function (el) {
      var t = get("mediaTeam.contactText"), u = get("mediaTeam.contactUrl");
      if (!filled(t) && !filled(u)) return;
      var label = filled(t) ? esc(t) : esc(u);
      el.innerHTML = filled(u) ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + label + "</a>" : label;
    });
  }

  function bindButtons() {
    document.querySelectorAll(".js-register").forEach(function (a) {
      a.href = registerHref();
      if (filled(get("registration.url"))) { a.target = "_blank"; a.rel = "noopener"; }
    });
    document.querySelectorAll(".js-share").forEach(function (a) {
      a.href = shareHref(a.getAttribute("data-anchor"), a.getAttribute("data-title"));
      a.target = "_blank"; a.rel = "noopener";
    });
  }

  /* ---------- عدّاد آخر موعد للتسجيل ---------- */
  function renderDeadline() {
    var d = parseDate(get("registration.deadline"));
    document.querySelectorAll("[data-deadline-left]").forEach(function (el) {
      if (!d) return;
      var left = daysBetween(today(), d);
      el.textContent = left > 0 ? "متبقٍ " + daysWord(left) : left === 0 ? "اليوم آخر يوم للتسجيل" : "انتهت فترة التسجيل";
    });
  }

  /* ---------- شريط المراحل ---------- */
  function renderStages() {
    var t = today();
    document.querySelectorAll("[data-stages]").forEach(function (list) {
      var items = list.querySelectorAll("[data-start]");
      var msg = "";
      items.forEach(function (li) {
        var s = parseDate(li.getAttribute("data-start")), e = parseDate(li.getAttribute("data-end"));
        var status = li.querySelector(".stage-status");
        li.classList.remove("is-current", "is-done");
        if (t > e) { li.classList.add("is-done"); if (status) status.textContent = "انتهت"; }
        else if (t >= s) {
          li.classList.add("is-current");
          if (status) status.textContent = "المرحلة الحالية";
          var left = daysBetween(t, e);
          msg = "نحن الآن في " + li.getAttribute("data-name") + (left > 0 ? " — متبقٍ " + daysWord(left) + " على نهايتها." : " — اليوم آخر أيامها.");
        }
      });
      if (!msg) {
        var first = parseDate(items[0].getAttribute("data-start"));
        var last = parseDate(items[items.length - 1].getAttribute("data-end"));
        if (t < first) msg = "تبدأ المرحلة الأولى بعد " + daysWord(daysBetween(t, first)) + ".";
        else if (t > last) msg = "انتهت مراحل المسابقة لهذا الموسم.";
        else msg = "بين مرحلتين: تابع إعلانات اللجنة لمعرفة نتائج التأهل.";
      }
      var out = list.parentNode.querySelector("[data-stage-msg]");
      if (out) out.textContent = msg;
    });
  }

  /* ---------- جدول تصفيات النادي ---------- */
  function renderQualifiers() {
    var host = document.getElementById("qualifiers");
    if (!host) return;
    var rows = (get("clubQualifiers") || []).filter(function (r) {
      return ["date", "time", "place", "supervisor", "supervisorPhone"].some(function (k) { return filled(r[k]); });
    });
    var section = document.getElementById("qualifiers-section");
    if (!rows.length) { if (section) section.hidden = true; return; }

    var cols = [
      ["date", "التاريخ"], ["time", "الوقت"], ["place", "المكان"],
      ["supervisor", "مشرف المجال"], ["supervisorPhone", "رقم المشرف"]
    ].filter(function (c) { return rows.some(function (r) { return filled(r[c[0]]); }); });

    var html = '<div class="table-wrap"><table class="table-stack"><thead><tr><th scope="col">المجال</th>' +
      cols.map(function (c) { return '<th scope="col">' + c[1] + "</th>"; }).join("") + "</tr></thead><tbody>";
    rows.forEach(function (r) {
      html += '<tr><th scope="row">' + esc(r.field) + "</th>";
      cols.forEach(function (c) {
        var v = r[c[0]], cell = "";
        if (filled(v)) {
          if (c[0] === "date") cell = esc(fmtDate(v));
          else if (c[0] === "supervisorPhone") cell = '<a class="ltr" href="tel:' + esc(String(v).replace(/[^\d+]/g, "")) + '">' + esc(v) + "</a>";
          else cell = esc(v);
        }
        html += '<td data-label="' + c[1] + '">' + cell + "</td>";
      });
      html += "</tr>";
    });
    host.innerHTML = html + "</tbody></table></div>";
    if (section) section.hidden = false;
  }

  /* ---------- من أي فئة أنا؟ ---------- */
  function initAgeCheck() {
    var input = document.getElementById("birthdate");
    var out = document.getElementById("age-result");
    if (!input || !out) return;
    input.max = new Date().toISOString().slice(0, 10);
    input.addEventListener("change", function () {
      var b = parseDate(input.value);
      if (!b) { out.innerHTML = ""; return; }
      var t = today();
      var age = t.getFullYear() - b.getFullYear();
      if (t.getMonth() < b.getMonth() || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) age--;
      var html;
      if (age >= 10 && age <= 16) {
        html = "<p>عمرك اليوم <strong>" + age + " سنة</strong>: أنت في <strong>الفئة الأولى (10 – 16 سنة)</strong>.</p>" +
          '<p>المجالات المتاحة لك: <a href="fields.html#debate">المناظرات</a> أو <a href="fields.html#recitation">الإلقاء</a>.</p>';
      } else if (age >= 17 && age <= 29) {
        html = "<p>عمرك اليوم <strong>" + age + " سنة</strong>: أنت في <strong>الفئة الثانية (17 – 29 سنة)</strong>.</p>" +
          '<p>المجالات المتاحة لك: <a href="fields.html#fusha">الشعر الفصيح</a>، <a href="fields.html#shaabi">الشعر الشعبي</a>، ' +
          '<a href="fields.html#art">الفنون التشكيلية</a>، <a href="fields.html#data">بيانات المستقبل</a>، <a href="fields.html#business">ريادة الأعمال</a>.</p>';
      } else {
        html = "<p>عمرك اليوم <strong>" + age + " سنة</strong>، والمسابقة للفئتين من 10 إلى 16 سنة ومن 17 إلى 29 سنة.</p>";
      }
      out.innerHTML = '<div class="notice">' + html + "<p><small>العبرة بعمرك في تاريخ التسجيل، لا بتاريخ اليوم.</small></p></div>";
    });
  }

  /* ---------- الحركة والتنقل ---------- */
  var REDUCED = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // دخول ناعم للمحتوى في المتصفحات التي لا تدعم الانتقال بين الصفحات
  function initPageEnter() {
    if (REDUCED) return;
    if (!("CSSViewTransitionRule" in window)) document.documentElement.classList.add("anim-enter");
  }

  // الهيدر يصغر عند التمرير
  function initHeaderScroll() {
    var h = document.getElementById("site-header");
    if (!h) return;
    var on = false;
    var update = function () {
      var s = window.scrollY > 24;
      if (s !== on) { on = s; h.classList.toggle("is-scrolled", s); }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  // شريط تقدّم ذهبي عند الانتقال إلى صفحة أخرى داخل الموقع
  function initNavProgress() {
    var bar = document.createElement("div");
    bar.className = "nav-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest("a[href]");
      if (!a || a.target === "_blank") return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return; // رابط داخل الصفحة نفسها
      bar.classList.remove("is-active");
      void bar.offsetWidth;
      bar.classList.add("is-active");
    });
    // عند الرجوع بزر «رجوع» تعود الصفحة من الذاكرة: أخفِ الشريط
    window.addEventListener("pageshow", function () { bar.classList.remove("is-active"); });
  }

  // ظهور العناصر عند التمرير، بتتابع داخل كل مجموعة
  function initReveal() {
    if (REDUCED || !("IntersectionObserver" in window)) return;
    var sel = ".section .section-head, .section .card, .stage, .steps li, .faq details, .section .table-wrap, .prize-mini > div";
    var els = Array.prototype.slice.call(document.querySelectorAll(sel)).filter(function (el) {
      return !el.closest(".home-hero, .page-hero") && !el.parentNode.closest(".reveal");
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) {
      var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return els.indexOf(c) !== -1; });
      el.style.setProperty("--d", Math.min(sibs.indexOf(el), 6) * 0.07 + "s");
      el.classList.add("reveal");
      io.observe(el);
    });
  }

  // صفحة المجالات: إبراز شريحة المجال الظاهر على الشاشة
  function initChipSpy() {
    var chips = document.querySelectorAll(".chips a[href^='#']");
    if (!chips.length || !("IntersectionObserver" in window)) return;
    var map = {};
    chips.forEach(function (c) { map[c.getAttribute("href").slice(1)] = c; });
    var current = null;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var c = map[en.target.id];
        if (!c || c === current) return;
        if (current) current.classList.remove("is-active");
        current = c;
        c.classList.add("is-active");
        var box = c.parentNode;
        box.scrollTo({ left: c.offsetLeft - (box.clientWidth - c.offsetWidth) / 2, behavior: REDUCED ? "auto" : "smooth" });
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  // رابط مباشر إلى قسم (مثل fields.html#art): بعد تحميل الخطوط والبيانات يتغير طول
  // المحتوى فوق القسم، فنعيد ضبط موضعه حتى يصل الزائر إلى القسم الصحيح
  function realignHash() {
    if (!location.hash || location.hash.length < 2) return;
    var el;
    try { el = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { return; }
    if (!el) return;
    var top = el.getBoundingClientRect().top;
    var margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    if (Math.abs(top - margin) > 4) window.scrollTo({ top: window.scrollY + top - margin, behavior: "auto" });
  }
  function initHashAlign() {
    if (!location.hash) return;
    var userMoved = false;
    ["wheel", "touchstart", "keydown"].forEach(function (t) {
      window.addEventListener(t, function () { userMoved = true; }, { once: true, passive: true });
    });
    var run = function () { if (!userMoved) realignHash(); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
    window.addEventListener("load", run);
    return run;
  }

  /* ---------- التشغيل ---------- */
  var hashAlign = initHashAlign();
  initPageEnter();
  renderHeader();
  renderFooter();
  renderBottomBar();
  bindButtons();
  renderStages();
  initAgeCheck();
  initHeaderScroll();
  initNavProgress();
  initReveal();
  initChipSpy();

  fetch("data/site.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : {}; })
    .catch(function () { return {}; })
    .then(function (d) {
      DATA = d || {};
      renderLogos();
      bindData();
      bindButtons();
      renderDeadline();
      renderQualifiers();
      if (hashAlign) hashAlign();
    });
})();
