/* ============================================================
   自源二閃 · 자원이섬 스튜디오 — site script
   - Opening logo splash (auto ~2.2s, tap / ENTER / ESC to skip, replayable)
   - Screenshot lightbox
   - Scroll reveal + sticky header state
   ============================================================ */
(function () {
  "use strict";

  var SPLASH_MS = 2200;
  var FADE_MS = 620;

  var splash = document.getElementById("splash");
  var main = document.getElementById("main");
  var enterBtn = document.getElementById("splashEnter");
  var replayBtn = document.getElementById("replaySplash");
  var header = document.getElementById("siteHeader");
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lightboxImg");
  var lbCap = document.getElementById("lightboxCap");
  var lbClose = document.getElementById("lightboxClose");

  var BLANK_IMG = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

  var splashOpen = false;
  var splashTimer = null;
  var splashHideTimer = null;

  function syncScrollLock() {
    var locked = splashOpen || (lightbox && !lightbox.hidden);
    document.body.classList.toggle("is-locked", !!locked);
  }

  /* ---------------- Splash ---------------- */
  function restartSplashAnimation() {
    splash.classList.add("is-reset");
    // force reflow so the CSS animations start over
    void splash.offsetWidth;
    splash.classList.remove("is-reset");
  }

  function startSplash(withReset) {
    if (!splash) return;
    clearTimeout(splashTimer);
    clearTimeout(splashHideTimer);
    splashOpen = true;
    splash.hidden = false;
    splash.removeAttribute("aria-hidden");
    splash.classList.remove("is-out");
    if (withReset) restartSplashAnimation();
    if (main) main.setAttribute("inert", "");
    syncScrollLock();
    splashTimer = setTimeout(closeSplash, SPLASH_MS);
  }

  function closeSplash() {
    if (!splash || !splashOpen) return;
    splashOpen = false;
    clearTimeout(splashTimer);
    splash.classList.add("is-out");
    splash.setAttribute("aria-hidden", "true");
    if (main) main.removeAttribute("inert");
    syncScrollLock();
    splashHideTimer = setTimeout(function () {
      if (!splashOpen) splash.hidden = true;
    }, FADE_MS);
  }

  if (splash) {
    startSplash(false);

    // tap anywhere on the splash (including the ENTER button) enters immediately
    splash.addEventListener("click", function () {
      closeSplash();
    });

    if (replayBtn) {
      replayBtn.addEventListener("click", function () {
        if (splashOpen) return;
        startSplash(true);
      });
    }
  }

  /* ---------------- Lightbox ---------------- */
  function openLightbox(btn) {
    if (!lightbox) return;
    var full = btn.getAttribute("data-full");
    var img = btn.querySelector("img");
    var cap = btn.getAttribute("data-cap") || "";
    if (!full) return;
    lbImg.src = full;
    lbImg.alt = img ? img.alt : cap;
    lbImg.classList.remove("is-wide");
    var thumb = new Image();
    thumb.onload = function () {
      if (lbImg.getAttribute("src") === full) lbImg.classList.toggle("is-wide", thumb.naturalWidth > thumb.naturalHeight);
    };
    thumb.src = full;
    lbCap.textContent = cap;
    lightbox.hidden = false;
    syncScrollLock();
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lbImg.src = BLANK_IMG;
    lbImg.alt = "";
    lbCap.textContent = "";
    syncScrollLock();
  }

  var shots = document.querySelectorAll(".shot");
  for (var i = 0; i < shots.length; i++) {
    (function (btn) {
      btn.addEventListener("click", function () {
        openLightbox(btn);
      });
    })(shots[i]);
  }

  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      var t = e.target;
      if (t === lbClose || (t && t.getAttribute && t.getAttribute("data-close") === "lightbox")) {
        closeLightbox();
      }
    });
  }

  /* ---------------- Keyboard ---------------- */
  document.addEventListener("keydown", function (e) {
    var key = e.key;
    if (splashOpen) {
      if (key === "Escape" || key === "Enter" || key === " ") {
        // Space/Enter on the focused button is handled as a click; still safe to close here
        if (key === " " && e.target === enterBtn) return;
        e.preventDefault();
        closeSplash();
      }
      return;
    }
    if (key === "Escape" && lightbox && !lightbox.hidden) {
      e.preventDefault();
      closeLightbox();
      if (replayBtn) replayBtn.focus();
    }
  });

  /* ---------------- Scroll reveal ---------------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: "0px 0px 0px 0px" }
    );
    for (var j = 0; j < revealEls.length; j++) {
      revealEls[j].classList.add("in-view");
      io.observe(revealEls[j]);
    }
  } else {
    for (var k = 0; k < revealEls.length; k++) revealEls[k].classList.add("in-view");
  }

  /* ---------------- Header state + dynamic scroll offset ---------------- */
  function syncHeaderHeight() {
    if (!header) return;
    var hh = Math.round(header.getBoundingClientRect().height);
    if (hh > 0) document.documentElement.style.setProperty("--header-h", hh + "px");
  }
  if (header) {
    syncHeaderHeight();
    window.addEventListener("resize", syncHeaderHeight);
    if ("ResizeObserver" in window) new ResizeObserver(syncHeaderHeight).observe(header);
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
})();
