// UI behaviour lives outside the Three.js module so the page stays usable
    // even if the CDN import or WebGL fails.
    (function () {
      var obs = typeof IntersectionObserver === 'function' && new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add("visible"); });
      }, { threshold: 0.1 });
      document.querySelectorAll(".fade-in").forEach(function (el) { if (obs) obs.observe(el); else el.classList.add("visible"); });

      var nav = document.querySelector("nav");
      var toggle = document.querySelector(".nav-toggle");
      toggle.addEventListener("click", function () {
        var open = nav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      nav.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && nav.classList.contains('open')) {
          nav.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
          toggle.focus();
        }
      });
      document.querySelectorAll(".nav-links a").forEach(function (a) {
        a.addEventListener("click", function () {
          nav.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });

      var prog = document.querySelector(".scroll-progress");
      function onScroll() {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        prog.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
      }
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();

      var motionOK = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

      // Letter-by-letter hero reveal; words stay intact so wrapping is clean
      var h1 = document.querySelector(".hero h1");
      if (motionOK && h1) {
        var name = h1.textContent;
        h1.setAttribute("aria-label", name);
        h1.textContent = "";
        var idx = 0;
        name.split(" ").forEach(function (word, wi, words) {
          var w = document.createElement("span");
          w.className = "h1-word";
          w.setAttribute("aria-hidden", "true");
          word.split("").forEach(function (ch) {
            var s = document.createElement("span");
            s.className = "h1-char";
            s.style.setProperty("--i", idx++);
            s.textContent = ch;
            w.appendChild(s);
          });
          h1.appendChild(w);
          if (wi < words.length - 1) h1.appendChild(document.createTextNode(" "));
        });
      }

      if (motionOK && finePointer) {
        document.documentElement.classList.add("js-fine-pointer");

        // Soft light that trails the cursor across the whole page
        var glow = document.querySelector(".cursor-glow");
        var gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy;
        window.addEventListener("pointermove", function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
        (function trail() {
          gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
          glow.style.transform = "translate3d(" + (gx - 300) + "px," + (gy - 300) + "px,0)";
          requestAnimationFrame(trail);
        })();

        // Card spotlight + subtle 3D tilt
        document.querySelectorAll(".card").forEach(function (card) {
          card.addEventListener("pointermove", function (e) {
            var r = card.getBoundingClientRect();
            var x = e.clientX - r.left, y = e.clientY - r.top;
            card.style.setProperty("--mx", (x / r.width) * 100 + "%");
            card.style.setProperty("--my", (y / r.height) * 100 + "%");
            card.style.setProperty("--ry", ((x / r.width) - .5) * 4 + "deg");
            card.style.setProperty("--rx", (.5 - (y / r.height)) * 4 + "deg");
          });
          card.addEventListener("pointerleave", function () {
            card.style.setProperty("--rx", "0deg");
            card.style.setProperty("--ry", "0deg");
          });
        });
      }
      // Lightbox: klik op de feature-screenshot opent de grote versie
      var lb = document.getElementById("lightbox");
      var lbBtn = document.querySelector(".shot-zoom");
      if (lb && lbBtn) {
        lbBtn.addEventListener("click", function () { lb.showModal(); document.body.style.overflow = "hidden"; });
        lb.addEventListener("close", function () { document.body.style.overflow = ""; });
        lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
        lb.querySelector(".lightbox-close").addEventListener("click", function () { lb.close(); });
      }

      // CV-knop: modal met taalkeuze (zonder JS downloadt de knop direct)
      var cvModal = document.getElementById("cv-modal");
      var cvBtn = document.querySelector(".cv-dl a");
      if (cvModal && cvBtn) {
        cvBtn.addEventListener("click", function (e) {
          e.preventDefault();
          cvModal.showModal();
        });
        cvModal.addEventListener("click", function (e) { if (e.target === cvModal) cvModal.close(); });
        cvModal.querySelector(".lightbox-close").addEventListener("click", function () { cvModal.close(); });
        cvModal.querySelectorAll(".cv-options a").forEach(function (a) {
          a.addEventListener("click", function () { setTimeout(function () { cvModal.close(); }, 150); });
        });
      }

    })();
