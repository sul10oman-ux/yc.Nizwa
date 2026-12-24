/*
 * الأخبار: تُقرأ من data/news.json
 * - news.html        قائمة الأخبار (الأحدث أولاً)
 * - news.html?id=…   الخبر كاملاً مع صوره وزر المشاركة
 * - index.html       أحدث ثلاثة أخبار في القسم #home-news
 */
(function () {
  "use strict";

  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  var WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5.1 5.2-1.4A9.9 9.9 0 1 0 12.04 2zm0 18.1c-1.5 0-3-.4-4.3-1.2l-.3-.2-3.1.8.8-3-.2-.3a8.2 8.2 0 1 1 7.1 3.9zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1.1 2.7.1.2 1.9 2.9 4.6 4 1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.5-.3z"/></svg>';

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmtDate(s) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s || "").trim());
    return m ? +m[3] + " " + MONTHS[+m[2] - 1] + " " + m[1] : String(s || "");
  }
  function link(item) { return "news.html?id=" + encodeURIComponent(item.id); }
  function absUrl(rel) { return new URL(rel, location.href).href; }
  function paragraphs(text) {
    return String(text || "").split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean)
      .map(function (p) { return "<p>" + esc(p).replace(/\n/g, "<br>") + "</p>"; }).join("");
  }
  // صورة لا يوجد ملفها تُزال بدلاً من ظهور أيقونة صورة مكسورة
  function imgTag(src, alt, cls, eager) {
    return '<img src="' + esc(src) + '" alt="' + esc(alt) + '"' + (cls ? ' class="' + cls + '"' : "") +
      (eager ? "" : ' loading="lazy"') + ' decoding="async" onerror="this.remove()">';
  }

  function load() {
    return fetch("data/news.json", { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : { news: [] }; })
      .catch(function () { return { news: [] }; })
      .then(function (d) {
        var list = (d && Array.isArray(d.news) ? d.news : []).filter(function (n) { return n && n.id && n.title; });
        return list.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
      });
  }

  function card(n) {
    var img = n.images && n.images[0];
    return '<a class="card news-card" href="' + link(n) + '">' +
      (img ? '<div class="news-thumb">' + imgTag(img, n.title) + "</div>" : "") +
      '<div class="news-card-body">' +
        '<div class="news-meta">' + (n.category ? '<span class="badge">' + esc(n.category) + "</span>" : "") +
          '<time datetime="' + esc(n.date) + '">' + esc(fmtDate(n.date)) + "</time></div>" +
        "<h3>" + esc(n.title) + "</h3>" +
        (n.summary ? "<p>" + esc(n.summary) + "</p>" : "") +
        '<span class="news-more">اقرأ الخبر</span>' +
      "</div></a>";
  }

  function renderList(host, list) {
    host.innerHTML = list.length
      ? '<div class="grid grid-3 news-grid">' + list.map(card).join("") + "</div>"
      : '<p class="lead">لا توجد أخبار منشورة حالياً.</p>';
  }

  function renderArticle(host, n) {
    var imgs = n.images || [];
    var url = absUrl(link(n));
    var share = "https://wa.me/?text=" + encodeURIComponent(n.title + "\n" + url);
    document.title = n.title + " | الأخبار — اللجنة الشبابية بنادي نزوى";

    var gallery = imgs.slice(1).map(function (src, i) {
      return '<a class="news-gallery-item" href="' + esc(src) + '" data-lightbox="' + (i + 1) + '">' +
        imgTag(src, n.title + " — صورة " + (i + 2)) + "</a>";
    }).join("");

    host.innerHTML =
      '<article class="news-article">' +
        '<p class="news-back"><a href="news.html">→ كل الأخبار</a></p>' +
        '<div class="news-meta">' + (n.category ? '<span class="badge">' + esc(n.category) + "</span>" : "") +
          '<time datetime="' + esc(n.date) + '">' + esc(fmtDate(n.date)) + "</time></div>" +
        '<h1 class="news-title">' + esc(n.title) + "</h1>" +
        (imgs[0] ? '<a class="news-hero-img" href="' + esc(imgs[0]) + '" data-lightbox="0">' + imgTag(imgs[0], n.title, "", true) + "</a>" : "") +
        '<div class="news-body">' + paragraphs(n.body) + "</div>" +
        (gallery ? '<div class="news-gallery">' + gallery + "</div>" : "") +
        '<div class="btn-row news-actions">' +
          '<a class="btn btn-wa" href="' + share + '" target="_blank" rel="noopener">' + WA + "شارك الخبر عبر واتساب</a>" +
          '<a class="btn btn-outline" href="news.html">كل الأخبار</a>' +
        "</div>" +
      "</article>";

    initLightbox(host, imgs, n.title);
  }

  // عرض الصورة مكبّرة عند الضغط عليها
  function initLightbox(host, imgs, title) {
    if (!imgs.length || typeof HTMLDialogElement === "undefined") return;
    var dlg = document.createElement("dialog");
    dlg.className = "lightbox";
    dlg.innerHTML = '<button type="button" class="lightbox-close" aria-label="إغلاق">×</button>' +
      '<button type="button" class="lightbox-nav lightbox-prev" aria-label="الصورة السابقة">›</button>' +
      '<img alt="">' +
      '<button type="button" class="lightbox-nav lightbox-next" aria-label="الصورة التالية">‹</button>';
    document.body.appendChild(dlg);
    var img = dlg.querySelector("img"), cur = 0;
    var show = function (i) { cur = (i + imgs.length) % imgs.length; img.src = imgs[cur]; img.alt = title + " — صورة " + (cur + 1); };
    var multi = imgs.length > 1;
    dlg.querySelectorAll(".lightbox-nav").forEach(function (b) { b.hidden = !multi; });
    dlg.querySelector(".lightbox-prev").addEventListener("click", function () { show(cur - 1); });
    dlg.querySelector(".lightbox-next").addEventListener("click", function () { show(cur + 1); });
    dlg.querySelector(".lightbox-close").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("keydown", function (e) {
      if (!multi) return;
      if (e.key === "ArrowLeft") show(cur + 1);
      if (e.key === "ArrowRight") show(cur - 1);
    });
    host.querySelectorAll("[data-lightbox]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        show(+a.getAttribute("data-lightbox"));
        dlg.showModal();
      });
    });
  }

  var listHost = document.getElementById("news-list");
  var homeHost = document.getElementById("home-news");
  if (!listHost && !homeHost) return;

  load().then(function (list) {
    if (listHost) {
      var id = new URLSearchParams(location.search).get("id");
      var head = document.getElementById("news-hero");
      if (id) {
        var item = list.filter(function (n) { return n.id === id; })[0];
        if (head) head.hidden = true;
        if (item) renderArticle(listHost, item);
        else listHost.innerHTML = '<p class="lead">لم نجد هذا الخبر.</p><p><a class="btn btn-outline" href="news.html">كل الأخبار</a></p>';
        window.scrollTo(0, 0);
      } else {
        renderList(listHost, list);
      }
    }
    if (homeHost) {
      var section = document.getElementById("home-news-section");
      if (!list.length) { if (section) section.hidden = true; return; }
      homeHost.innerHTML = '<div class="grid grid-3 news-grid">' + list.slice(0, 3).map(card).join("") + "</div>";
      if (section) section.hidden = false;
    }
  });
})();
