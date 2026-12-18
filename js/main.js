/* =========================================================
   Kumar Gold Works — interactions
   Uses jQuery for DOM/events and GSAP + ScrollTrigger for motion.
   Every effect degrades gracefully: if a library fails to load,
   the content stays visible and links keep working.
   ========================================================= */
(function ($) {
  "use strict";

  var hasGSAP = typeof window.gsap !== "undefined";
  var hasST = hasGSAP && typeof window.ScrollTrigger !== "undefined";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var lenis = null;

  if (hasST) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Helpers ---------- */
  function splitWords(el) {
    // Wrap every word in <span class="w"><span>word</span></span>, keeping <em> and <br>.
    var out = [];
    $(el).contents().each(function () {
      if (this.nodeType === 3) {
        this.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          out.push(/^\s+$/.test(part) ? " " : '<span class="w"><span>' + part + "</span></span>");
        });
      } else if (this.nodeName === "BR") {
        out.push("<br>");
      } else {
        var tag = this.nodeName.toLowerCase();
        $(this).text().split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          out.push(/^\s+$/.test(part) ? " " : '<span class="w"><span><' + tag + ">" + part + "</" + tag + "></span></span>");
        });
      }
    });
    el.innerHTML = out.join("");
  }

  function scrollToTarget(hash) {
    var $t = $(hash);
    if (!$t.length) return;
    if (lenis) {
      lenis.scrollTo($t[0], { offset: 0, duration: 1.6 });
    } else {
      $("html, body").animate({ scrollTop: $t.offset().top }, 900);
    }
  }

  /* ---------- Smooth scrolling (Lenis) ---------- */
  function initSmoothScroll() {
    if (reduceMotion || typeof window.Lenis === "undefined") return;
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
    if (hasST) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }

  /* ---------- Loader ---------- */
  function initLoader(done) {
    var $loader = $("#loader");
    $("body").addClass("is-loading");
    var minTime = reduceMotion ? 200 : 2100;
    var start = Date.now();
    var finished = false;

    function hide() {
      if (finished) return;
      finished = true;
      var wait = Math.max(0, minTime - (Date.now() - start));
      setTimeout(function () {
        $("body").removeClass("is-loading");
        if (hasGSAP) {
          gsap.to($loader, {
            yPercent: -100, duration: 1.1, ease: "power4.inOut",
            onComplete: function () { $loader.remove(); }
          });
          setTimeout(done, 450);
        } else {
          $loader.fadeOut(500, function () { $loader.remove(); });
          done();
        }
      }, wait);
    }
    if (document.readyState === "complete") hide();
    else $(window).on("load", hide);
    setTimeout(hide, 4500); // safety net if a CDN is slow
  }

  /* ---------- Header ---------- */
  function initHeader() {
    var $head = $("#siteHead");
    var lastY = 0;
    var $toTop = $("#toTop");
    var bar = document.getElementById("ttBar");
    var CIRC = 132;

    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      $head.toggleClass("is-scrolled", y > 40);
      // hide on scroll down, show on scroll up (never while menu is open)
      if (!$("body").hasClass("menu-open")) {
        $head.toggleClass("is-hidden", y > lastY && y > 400);
      }
      lastY = y;

      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? y / max : 0;
      if (bar) bar.style.strokeDashoffset = CIRC - CIRC * p;
      $toTop.toggleClass("is-visible", y > window.innerHeight * 0.8);
    }
    $(window).on("scroll", onScroll);
    onScroll();
  }

  /* ---------- Fullscreen menu ---------- */
  function initMenu() {
    var $body = $("body");
    var $toggle = $("#menuToggle");
    var $menu = $("#menu");

    function setOpen(open) {
      $body.toggleClass("menu-open", open);
      $toggle.attr("aria-expanded", open).attr("aria-label", open ? "Close menu" : "Open menu");
      $toggle.find(".menu-label").text(open ? "Close" : "Menu");
      $menu.attr("aria-hidden", !open);
      if (lenis) { open ? lenis.stop() : lenis.start(); }
    }

    $toggle.on("click", function () { setOpen(!$body.hasClass("menu-open")); });
    $(document).on("keydown", function (e) { if (e.key === "Escape") setOpen(false); });

    // In-page links: close menu, then glide to the section
    $(document).on("click", 'a[href^="#"]', function (e) {
      var hash = $(this).attr("href");
      if (hash.length < 2 || !$(hash).length) return;
      e.preventDefault();
      var wasOpen = $body.hasClass("menu-open");
      setOpen(false);
      setTimeout(function () { scrollToTarget(hash); }, wasOpen ? 450 : 0);
    });
  }

  /* ---------- Golden particles ---------- */
  function initParticles() {
    var canvas = document.getElementById("particles");
    if (!canvas || reduceMotion) return;
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W, H, parts = [];
    var count = window.innerWidth < 768 ? 40 : 90;
    var running = true;

    function resize() {
      W = canvas.offsetWidth; H = canvas.offsetHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make() {
      return {
        x: Math.random() * W, y: H + Math.random() * H * 0.5,
        r: Math.random() * 1.8 + 0.4,
        vy: Math.random() * 0.35 + 0.12, vx: (Math.random() - 0.5) * 0.2,
        a: Math.random() * 0.6 + 0.2, tw: Math.random() * Math.PI * 2
      };
    }
    resize();
    for (var i = 0; i < count; i++) { var p = make(); p.y = Math.random() * H; parts.push(p); }

    function tick() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y -= p.vy; p.x += p.vx; p.tw += 0.03;
        if (p.y < -10) parts[i] = make();
        var alpha = p.a * (0.6 + 0.4 * Math.sin(p.tw));
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        g.addColorStop(0, "rgba(255,241,174," + alpha + ")");
        g.addColorStop(1, "rgba(212,168,75,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    tick();

    $(window).on("resize", resize);
    // pause when hero is off-screen to save battery
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        var vis = entries[0].isIntersecting;
        if (vis && !running) { running = true; tick(); }
        else if (!vis) { running = false; }
      }).observe(canvas);
    }
  }

  /* ---------- Cursor glow, magnetic buttons, 3D tilt, hero parallax ---------- */
  function initPointerFX() {
    if (!finePointer || reduceMotion) return;
    var $body = $("body");
    var glow = document.querySelector(".cursor-glow");
    var gx = window.innerWidth / 2, gy = window.innerHeight / 2, tx = gx, ty = gy;

    $(window).on("mousemove", function (e) { tx = e.clientX; ty = e.clientY; $body.addClass("has-cursor"); });
    $(document).on("mouseleave", function () { $body.removeClass("has-cursor"); });
    (function loop() {
      gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
      if (glow) glow.style.transform = "translate3d(" + gx + "px," + gy + "px,0)";
      requestAnimationFrame(loop);
    })();

    // Magnetic buttons
    $(".magnetic").on("mousemove", function (e) {
      var r = this.getBoundingClientRect();
      var x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      $(this).css("transform", "translate(" + x * 0.18 + "px," + y * 0.28 + "px)");
    }).on("mouseleave", function () { $(this).css("transform", ""); });

    // Hero mouse parallax
    var $layers = $(".hero [data-depth]");
    $(".hero").on("mousemove", function (e) {
      var cx = e.clientX / window.innerWidth - 0.5, cy = e.clientY / window.innerHeight - 0.5;
      $layers.each(function () {
        var d = parseFloat($(this).data("depth")) || 1;
        if (hasGSAP) gsap.to(this, { x: cx * 30 * d, y: cy * 24 * d, duration: 1.2, ease: "power3.out", overwrite: "auto" });
      });
    });
  }


  /* ---------- The Making: sticky scroll story (no GSAP needed) ---------- */
  function initMaking() {
    var $sec = $("#making");
    if (!$sec.length) return;
    var scroller = document.getElementById("makingScroll");
    var $steps = $sec.find(".mk-step");
    var $scenes = $sec.find(".mk-scene");
    var ring = document.getElementById("mkRing");
    var big = document.getElementById("mkBig");
    var N = $steps.length, CIRC = 603, current = -1;
    var desk = window.matchMedia("(min-width: 992px)");

    function setStep(i) {
      if (i === current) return;
      current = i;
      $steps.removeClass("is-active").eq(i).addClass("is-active");
      $scenes.removeClass("is-active").eq(i).addClass("is-active");
      $sec.attr("data-step", i);
      if (big) big.textContent = "0" + (i + 1);
    }
    function progress() {
      var r = scroller.getBoundingClientRect();
      var total = scroller.offsetHeight - window.innerHeight;
      return Math.min(1, Math.max(0, -r.top / (total || 1)));
    }
    function update() {
      if (!desk.matches) return;
      var p = progress();
      setStep(Math.min(N - 1, Math.floor(p * N)));
      if (ring) ring.style.strokeDashoffset = CIRC - CIRC * p;
    }
    $(window).on("scroll resize", update);
    update();

    // Click a step to jump to it
    $steps.on("click", function () {
      if (!desk.matches) return;
      var i = +$(this).data("i");
      var total = scroller.offsetHeight - window.innerHeight;
      var y = $(scroller).offset().top + total * ((i + 0.5) / N);
      if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: "smooth" });
    });
  }

  /* ---------- Showcase: 3D rotating vault ---------- */
  function initVault() {
    var stage = document.getElementById("vault");
    var ring = document.getElementById("vaultRing");
    if (!stage || !ring) return;
    var $items = $(ring).children(".vault-item");
    var N = $items.length, step = 360 / N;
    var angle = 0, target = 0, radius = 0, active = -1;
    var dragging = false, startX = 0, startTarget = 0, moved = 0;
    var autoTimer = null, visible = false, hovering = false;

    function layout() {
      var w = ring.offsetWidth;
      radius = Math.round((w / 2) / Math.tan(Math.PI / N) + w * 0.18);
      $items.each(function (i) {
        this.style.transform = "rotateY(" + (i * step) + "deg) translateZ(" + radius + "px)";
      });
    }
    function idxFromAngle(a) { return ((Math.round(-a / step) % N) + N) % N; }
    function render() {
      ring.style.transform = "translateZ(" + (-radius) + "px) rotateX(-6deg) rotateY(" + angle + "deg)";
      $items.each(function (i) {
        var d = ((i * step + angle) % 360 + 360) % 360; if (d > 180) d -= 360;
        var t = Math.abs(d) / 180;               // 0 = front, 1 = back
        this.style.opacity = (1 - t * 0.85).toFixed(3);
        this.style.filter = "brightness(" + (1 - t * 0.6).toFixed(3) + ")";
        this.style.zIndex = Math.round(100 - t * 100);
      });
      var i = idxFromAngle(angle);
      if (i !== active) setCaption(i);
    }
    function setCaption(i) {
      active = i;
      var $it = $items.eq(i);
      var $cap = $(".vault-caption");
      $cap.addClass("is-swapping");
      setTimeout(function () {
        $("#vCur").text((i + 1 < 10 ? "0" : "") + (i + 1));
        $("#vTa").text($it.data("ta"));
        $("#vName").text($it.data("name"));
        $cap.removeClass("is-swapping");
      }, 180);
      $(".vault-pill").removeClass("is-active").eq(i).addClass("is-active");
    }
    (function loop() {
      if (!dragging) angle += (target - angle) * (reduceMotion ? 1 : 0.09);
      if (Math.abs(target - angle) > 0.01 || dragging) render();
      requestAnimationFrame(loop);
    })();

    function go(delta) { target = Math.round(target / step) * step - delta * step; restartAuto(); }
    function goTo(i) {
      var cur = idxFromAngle(target);
      var diff = i - cur;
      if (diff > N / 2) diff -= N; if (diff < -N / 2) diff += N;
      go(diff);
    }
    $("#vNext").on("click", function () { go(1); });
    $("#vPrev").on("click", function () { go(-1); });
    $(".vault-pill").on("click", function () { goTo(+$(this).data("i")); });
    $(stage).on("keydown", function (e) {
      if (e.key === "ArrowRight") { go(1); e.preventDefault(); }
      if (e.key === "ArrowLeft") { go(-1); e.preventDefault(); }
    });
    $items.on("click", function () { if (moved < 6) goTo($items.index(this)); });

    // Drag / swipe
    stage.addEventListener("pointerdown", function (e) {
      dragging = true; moved = 0; startX = e.clientX; startTarget = angle;
      stage.classList.add("is-dragging");
      stopAuto();
    });
    window.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX; moved = Math.abs(dx);
      angle = target = startTarget + dx * (step / ring.offsetWidth) * 1.1;
      render();
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false; stage.classList.remove("is-dragging");
      target = Math.round(angle / step) * step;
      restartAuto();
    }
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    // Gentle autoplay while on screen
    function stopAuto() { clearInterval(autoTimer); autoTimer = null; }
    function restartAuto() {
      stopAuto();
      if (reduceMotion || !visible || hovering) return;
      autoTimer = setInterval(function () { target -= step; }, 3800);
    }
    $(stage).on("mouseenter", function () { hovering = true; stopAuto(); })
            .on("mouseleave", function () { hovering = false; restartAuto(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; restartAuto(); }, { threshold: 0.3 }).observe(stage);
    }

    layout(); render(); setCaption(0);
    $(window).on("resize", function () { layout(); render(); });
  }

  /* ---------- Sacred & Silver: orbit <-> list highlight ---------- */
  function initSacred() {
    var $items = $(".sac-item"), $nodes = $(".orb-node, .orb-center");
    if (!$items.length) return;
    var cur = 0, timer = null;
    function set(i) {
      cur = i;
      $items.removeClass("is-active").filter('[data-i="' + i + '"]').addClass("is-active");
      $nodes.removeClass("is-active").filter('[data-i="' + i + '"]').addClass("is-active");
    }
    function cycle() { clearInterval(timer); if (!reduceMotion) timer = setInterval(function () { set((cur + 1) % $items.length); }, 3200); }
    $items.add($nodes).on("mouseenter click focus", function () { set(+$(this).data("i")); cycle(); });
    set(0); cycle();
  }

  /* ---------- Hero intro (after loader) ---------- */
  function prepareHero() {
    if (!hasGSAP || reduceMotion) return;
    gsap.set(".ht-word", { yPercent: 110 });
    gsap.set([".hero-eyebrow", ".hero-tamil", ".hero-lead", ".hero-cta", ".scroll-cue"], { autoAlpha: 0, y: 30 });
    gsap.set(".hv-arch", { clipPath: "inset(100% 0 0 0 round 999px 999px 24px 24px)" });
    gsap.set(".hv-necklace", { scale: 1.25, autoAlpha: 0 });
    gsap.set([".hv-badge", ".hv-float"], { scale: 0, autoAlpha: 0 });
  }
  function playHero() {
    if (!hasGSAP || reduceMotion) return;
    var tl = gsap.timeline({ defaults: { ease: "power4.out" } });
    tl.to(".hv-arch", { clipPath: "inset(0% 0 0 0 round 999px 999px 24px 24px)", duration: 1.6, ease: "expo.inOut" })
      .to(".ht-word", { yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.3)
      .to(".hv-necklace", { scale: 1, autoAlpha: 1, duration: 1.6 }, 0.8)
      .to(".hero-eyebrow", { autoAlpha: 1, y: 0, duration: 1 }, 0.6)
      .to([".hero-tamil", ".hero-lead", ".hero-cta"], { autoAlpha: 1, y: 0, duration: 1, stagger: 0.12 }, 0.9)
      .to([".hv-badge", ".hv-float"], { scale: 1, autoAlpha: 1, duration: 1.2, stagger: 0.15, ease: "back.out(1.6)" }, 1.1)
      .to(".scroll-cue", { autoAlpha: 1, y: 0, duration: 1 }, 1.5);
  }

  /* ---------- Scroll animations ---------- */
  function initScrollFX() {
    // Split headings into words (also used without GSAP for consistent layout)
    $(".split-lines").each(function () { splitWords(this); });
    if (!hasST || reduceMotion) return;

    // Word-by-word heading reveal
    $(".split-lines").each(function () {
      gsap.from($(this).find(".w > span"), {
        yPercent: 110, duration: 1.2, ease: "power4.out", stagger: 0.05,
        scrollTrigger: { trigger: this, start: "top 85%" }
      });
    });

    // Fade-up blocks
    gsap.utils.toArray(".reveal-up").forEach(function (el) {
      gsap.from(el, { y: 50, autoAlpha: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
    });

    // Image curtain reveal
    gsap.utils.toArray(".img-reveal").forEach(function (el) {
      gsap.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, {
        clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut",
        scrollTrigger: { trigger: el, start: "top 80%" },
        onComplete: function () { el.style.clipPath = ""; }
      });
      var img = el.querySelector("img");
      if (img) gsap.from(img, { scale: 1.3, duration: 2, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 80%" } });
    });

    // Parallax helpers
    gsap.utils.toArray("[data-speed]").forEach(function (el) {
      var s = parseFloat(el.getAttribute("data-speed")) || 0.1;
      gsap.to(el, { yPercent: s * 300, ease: "none", scrollTrigger: { trigger: el.closest("section"), scrub: true } });
    });
    gsap.to(".ac-side", { y: -60, ease: "none", scrollTrigger: { trigger: ".about", scrub: true } });

    // Hero drifts away as you scroll
    gsap.to(".hero-visual", { yPercent: 18, scale: 0.94, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero-copy", { yPercent: -12, autoAlpha: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "40% top", end: "bottom top", scrub: true } });

    // Why-us: gold lines draw in, items rise
    gsap.utils.toArray(".why-item").forEach(function (el) {
      gsap.fromTo(el, { "--line": 0 }, { "--line": 1, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%" } });
      gsap.from(el.children, { y: 40, autoAlpha: 0, duration: 1, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } });
    });

    // Horizontal services on desktop; native swipe on touch screens
    var mm = gsap.matchMedia();
    mm.add("(min-width: 992px)", function () {
      var track = document.getElementById("servicesTrack");
      var bar = document.getElementById("svcProgress");
      function dist() { return track.scrollWidth - window.innerWidth; }

      var tween = gsap.to(track, {
        x: function () { return -dist(); },
        ease: "none",
        scrollTrigger: {
          trigger: ".services-pin",
          start: "top top",
          end: function () { return "+=" + dist(); },
          pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: function (self) { if (bar) bar.style.width = (self.progress * 100) + "%"; }
        }
      });

      // Each service panel's artwork gently turns as it passes
      gsap.utils.toArray(".svc:not(.svc--intro) .svc-art img").forEach(function (img) {
        gsap.fromTo(img, { rotate: -10, scale: 0.85 }, {
          rotate: 6, scale: 1, ease: "none",
          scrollTrigger: { trigger: img.closest(".svc"), containerAnimation: tween, start: "left right", end: "right left", scrub: true }
        });
      });
    });
  }

  /* ---------- Boot ---------- */
  $(function () {
    $("#year").text(new Date().getFullYear());
    initSmoothScroll();
    prepareHero();
    initHeader();
    initMenu();
    initParticles();
    initPointerFX();
    initMaking();
    initVault();
    initSacred();
    initScrollFX();
    initLoader(function () {
      playHero();
      if (hasST) ScrollTrigger.refresh();
    });
  });
})(jQuery);
