(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = matchMedia("(hover: none), (pointer: coarse)").matches;
  document.documentElement.classList.add("js-ready");

  /* ---------- Smooth scroll (lerp) ---------- */
  let targetScroll = window.scrollY;
  let currentScroll = window.scrollY;
  let scrolling = false;
  let smoothLoop = () => {};

  if (!reduceMotion && !isTouch) {
    smoothLoop = () => {
      currentScroll += (targetScroll - currentScroll) * 0.12;
      if (Math.abs(targetScroll - currentScroll) < 0.3) {
        currentScroll = targetScroll;
        scrolling = false;
      }
      window.scrollTo(0, currentScroll);
      onScrollFrame();
      if (scrolling) requestAnimationFrame(smoothLoop);
    };

    document.addEventListener(
      "wheel",
      (event) => {
        event.preventDefault();
        targetScroll += event.deltaY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        targetScroll = Math.max(0, Math.min(targetScroll, max));
        if (!scrolling) {
          scrolling = true;
          requestAnimationFrame(smoothLoop);
        }
      },
      { passive: false }
    );
  }

  /* ---------- Boot ---------- */
  const boot = document.createElement("div");
  boot.className = "page-boot";
  boot.innerHTML = '<div class="page-boot-flash"></div><div class="page-boot-mark">POTE SPA</div>';
  document.body.prepend(boot);

  const progress = document.createElement("div");
  progress.className = "scroll-progress";
  document.body.prepend(progress);

  /* Cursor */
  let cursorDot;
  let cursorRing;
  let cursorGlow;
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;
  let glowX = mouseX;
  let glowY = mouseY;

  if (!reduceMotion && !isTouch) {
    cursorDot = document.createElement("div");
    cursorDot.className = "cursor-dot";
    cursorRing = document.createElement("div");
    cursorRing.className = "cursor-ring";
    cursorRing.innerHTML = `
      <svg class="cursor-bunny" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path
          class="cursor-bunny-line"
          d="M22 50
             C14 50 10 42 12 34
             C13 28 18 25 22 24
             C20 16 18 8 22 4
             C25 1 28 6 28 12
             C28 16 29 20 31 23
             C33 20 35 15 36 10
             C37 4 41 1 44 5
             C47 9 45 16 43 23
             C48 25 52 30 51 37
             C50 46 43 51 35 51
             C32 51 29 50 27 49
             C26 52 24 54 21 55
             C18 56 16 54 17 51
             C18 49 20 49 22 50
             Z"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle class="cursor-bunny-eye" cx="27.5" cy="35" r="1.4" fill="currentColor"/>
        <circle class="cursor-bunny-eye" cx="37.5" cy="35" r="1.4" fill="currentColor"/>
      </svg>
    `;
    cursorGlow = document.createElement("div");
    cursorGlow.className = "cursor-glow";
    document.body.append(cursorDot, cursorRing, cursorGlow);

    window.addEventListener("pointermove", (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    });

    const hoverables = "a, button, .btn, .treatment-card, .blog-card, .faq-item, .ig-grid img, .social-link, summary, input, textarea";
    document.addEventListener("pointerover", (event) => {
      if (event.target.closest(hoverables)) document.body.classList.add("is-hovering");
    });
    document.addEventListener("pointerout", (event) => {
      if (event.target.closest(hoverables)) document.body.classList.remove("is-hovering");
    });

    const cursorLoop = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      glowX += (mouseX - glowX) * 0.08;
      glowY += (mouseY - glowY) * 0.08;
      cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
      cursorGlow.style.transform = `translate(${glowX}px, ${glowY}px) translate(-50%, -50%)`;
      requestAnimationFrame(cursorLoop);
    };
    cursorLoop();
  }

  /* Orbs in sections */
  if (!reduceMotion) {
    document.querySelectorAll(".section-2, .section-3, .section-4, .section-5").forEach((section, index) => {
      for (let i = 1; i <= 2; i++) {
        const orb = document.createElement("div");
        orb.className = `orb orb--${((index + i) % 3) + 1}`;
        section.prepend(orb);
      }
    });
  }

  /* Marquee under treatments header */
  const blogHeading = document.querySelector(".blog-heading");
  if (blogHeading && !reduceMotion) {
    const strip = document.createElement("div");
    strip.className = "marquee-strip";
    strip.setAttribute("data-reveal", "up-soft");
    const phrase = "RO · TRYGHED · NATURLIG PLEJE · KATTE · KANINER · ";
    strip.innerHTML = `<div class="marquee-track"><span>${phrase.repeat(4)}</span><span>${phrase.repeat(4)}</span></div>`;
    blogHeading.parentElement?.insertBefore(strip, blogHeading);
  }

  /* Split hero title into words */
  const splitWords = (el) => {
    if (!el || reduceMotion) return;
    const html = el.innerHTML;
    // Keep nested SVG on second line – split text nodes carefully
    const walkerParts = [];
    el.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent || "";
        text.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            walkerParts.push(document.createTextNode(part));
          } else {
            const span = document.createElement("span");
            span.className = "word";
            span.textContent = part;
            walkerParts.push(span);
          }
        });
      } else {
        walkerParts.push(node.cloneNode(true));
      }
    });
    el.innerHTML = "";
    walkerParts.forEach((part) => el.appendChild(part));
    el.classList.add("word-split");
  };

  document.querySelectorAll(".hero-title-line").forEach(splitWords);
  document.querySelectorAll(".section-2-title, .blog-heading, .section-5-title, .panel-card-title").forEach((el) => {
    splitWords(el);
    el.setAttribute("data-reveal", el.getAttribute("data-reveal") || "up-soft");
  });

  const finishBoot = () => {
    boot.classList.add("is-done");
    const hero = document.querySelector(".section-1");
    hero?.classList.add("is-alive");
    hero?.querySelectorAll(".word-split").forEach((line, lineIndex) => {
      line.classList.add("is-alive");
      line.querySelectorAll(".word").forEach((word, wordIndex) => {
        word.style.transitionDelay = `${0.5 + lineIndex * 0.18 + wordIndex * 0.07}s`;
      });
    });
    window.setTimeout(() => {
      document.querySelector(".hero-badge")?.classList.add("is-floating");
    }, 2400);
  };

  if (reduceMotion) {
    boot.remove();
    progress.remove();
    document.querySelector(".section-1")?.classList.add("is-alive");
    document.querySelectorAll(".word-split").forEach((el) => el.classList.add("is-alive", "is-inview"));
  } else {
    window.setTimeout(finishBoot, 1200);
  }

  /* Auto-tag reveals */
  const tag = (selector, attrs = {}) => {
    document.querySelectorAll(selector).forEach((el) => {
      Object.entries(attrs).forEach(([key, value]) => {
        if (!el.hasAttribute(key)) el.setAttribute(key, value);
      });
    });
  };

  tag(".section-2-header", { "data-reveal": "up-soft" });
  tag(".treatment-grid", { "data-stagger": "" });
  tag(".section-2-actions", { "data-reveal": "scale" });
  tag(".info-panel", { "data-stagger": "" });
  tag(".partners-card", { "data-reveal": "left" });
  tag(".reviews-card", { "data-reveal": "right" });
  tag(".products-card", { "data-reveal": "left" });
  tag(".instagram-card", { "data-reveal": "right" });
  tag(".blog-grid", { "data-stagger": "" });
  tag(".faq-card", { "data-reveal": "left" });
  tag(".contact-info", { "data-reveal": "up-soft" });
  tag(".contact-form", { "data-reveal": "up-soft" });
  tag(".contact-visual", { "data-reveal": "right" });
  tag(".footer-brand", { "data-reveal": "up-soft" });
  tag(".footer-col", { "data-reveal": "up-soft" });
  tag(".footer-cta", { "data-reveal": "scale" });
  tag(".marquee-strip", { "data-reveal": "fade" });

  document.querySelectorAll(".section-2, .section-3, .section-4, .section-5").forEach((section) => {
    section.classList.add("section-wash");
  });

  document.querySelectorAll(".treatment-card, .blog-card, .promo-card, .newsletter-card, .panel-card").forEach((card) => {
    card.classList.add("tilt-card");
  });

  /* Intersection Observer */
  if (!reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-inview");
          if (entry.target.classList.contains("word-split")) {
            entry.target.querySelectorAll(".word").forEach((word, index) => {
              word.style.transitionDelay = `${0.08 + index * 0.06}s`;
            });
          }
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -10% 0px" }
    );

    document.querySelectorAll("[data-reveal], [data-stagger], .section-wash, .footer-cta, .marquee-strip").forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll("[data-reveal], [data-stagger], .section-wash, .footer-cta, .marquee-strip, .word-split").forEach((el) => {
      el.classList.add("is-inview", "is-alive");
    });
  }

  /* Scroll effects */
  const header = document.querySelector(".header");
  const section1 = document.querySelector(".section-1");
  const heroVisual = document.querySelector(".hero-visual");
  const heroImage = document.querySelector(".hero-image");
  const reviewScore = document.querySelector(".review-score");

  let scored = false;
  const animateScore = () => {
    if (!reviewScore || scored) return;
    scored = true;
    const end = 4.9;
    const start = performance.now();
    const duration = 1400;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = (end * eased).toFixed(1).replace(".", ",");
      reviewScore.textContent = `${value}/5 på Google`;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const onScrollFrame = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
    progress.style.width = `${pct}%`;

    if (header) header.classList.toggle("is-scrolled", scrollY > 24);
    if (section1) section1.classList.toggle("is-compact", scrollY > 40);

    if (!reduceMotion && heroVisual && heroImage) {
      const max = Math.min(scrollY, window.innerHeight);
      heroVisual.style.transform = `translate3d(${max * 0.04}px, ${max * 0.28}px, 0) rotate(${max * 0.01}deg)`;
      heroImage.style.transform = `scale(${1 + max * 0.00028}) translateY(${max * -0.05}px)`;
    }

    document.querySelectorAll(".orb").forEach((orb, index) => {
      const speed = 0.04 + (index % 3) * 0.02;
      orb.style.translate = `0 ${scrollY * speed * (index % 2 === 0 ? 1 : -1)}px`;
    });

    const reviews = document.querySelector("#anmeldelser");
    if (reviews) {
      const rect = reviews.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.75) animateScore();
    }
  };

  let ticking = false;
  const onScroll = () => {
    if (reduceMotion || isTouch) {
      onScrollFrame();
      return;
    }
    if (scrolling) return;
    targetScroll = window.scrollY;
    currentScroll = window.scrollY;
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onScrollFrame();
      ticking = false;
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScrollFrame();

  /* Anchor smooth scroll */
  if (!reduceMotion && !isTouch) {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (event) => {
        const id = anchor.getAttribute("href");
        if (!id || id === "#") return;
        const el = document.querySelector(id);
        if (!el) return;
        event.preventDefault();
        targetScroll = el.getBoundingClientRect().top + window.scrollY - 12;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        targetScroll = Math.max(0, Math.min(targetScroll, max));
        if (!scrolling) {
          scrolling = true;
          requestAnimationFrame(smoothLoop);
        }
      });
    });
  }

  /* Active nav */
  const navLinks = [...document.querySelectorAll(".nav-link[href^='#']")];
  const sections = navLinks.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);
  if (sections.length) {
    const navIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => link.classList.toggle("is-active", link.getAttribute("href") === id));
        });
      },
      { threshold: 0.3 }
    );
    sections.forEach((section) => navIo.observe(section));
  }

  /* 3D tilt */
  if (!reduceMotion && !isTouch) {
    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        const rotateY = (x - 0.5) * 14;
        const rotateX = (0.5 - y) * 12;
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px) scale(1.02)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* Magnetic buttons */
  if (!reduceMotion && !isTouch) {
    document.querySelectorAll(".btn--primary").forEach((btn) => {
      btn.addEventListener("pointermove", (event) => {
        const rect = btn.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.16}px, ${y * 0.2 - 3}px) scale(1.03)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* Before / after slider */
  document.querySelectorAll("[data-ba-slider]").forEach((slider) => {
    const range = slider.querySelector(".ba-range");
    const beforeWrap = slider.querySelector(".ba-before-wrap");
    const beforeImg = slider.querySelector(".ba-before");
    const handle = slider.querySelector(".ba-handle");
    if (!range || !beforeWrap || !handle) return;

    const syncBeforeWidth = () => {
      if (beforeImg) beforeImg.style.width = `${slider.clientWidth}px`;
    };

    const setPos = (value) => {
      const pct = `${value}%`;
      beforeWrap.style.width = pct;
      handle.style.left = pct;
    };

    range.addEventListener("input", () => setPos(range.value));
    window.addEventListener("resize", syncBeforeWidth);
    syncBeforeWidth();
    setPos(range.value);
  });

  /* Forms */
  document.querySelectorAll(".newsletter-form, .contact-form").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const btn = form.querySelector("button[type='submit']");
      if (!btn) {
        form.reset();
        return;
      }
      const original = btn.textContent;
      btn.textContent = "Tak!";
      btn.disabled = true;
      btn.style.transform = "scale(1.05)";
      window.setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
        btn.style.transform = "";
        form.reset();
      }, 1700);
    });
  });
})();
