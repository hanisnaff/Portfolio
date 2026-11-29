(() => {
  const $ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const menu = document.querySelector(".menu");
  const nav = document.querySelector(".site-header nav");

  if (menu && nav) {
    menu.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menu.setAttribute("aria-expanded", String(open));
    });
    $("a", nav).forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open");
      menu.setAttribute("aria-expanded", "false");
    }));
  }

  const progress = document.createElement("div");
  progress.className = "reading-progress";
  progress.innerHTML = "<span></span>";
  document.body.append(progress);

  const backToTop = document.createElement("button");
  backToTop.className = "back-top";
  backToTop.type = "button";
  backToTop.setAttribute("aria-label", "Back to top");
  backToTop.textContent = "↑";
  backToTop.addEventListener("click", () => scrollTo({
    top: 0,
    behavior: reduceMotion ? "auto" : "smooth"
  }));
  document.body.append(backToTop);

  const updateScrollUI = () => {
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    progress.firstElementChild.style.transform =
      "scaleX(" + (maxScroll > 0 ? scrollY / maxScroll : 0) + ")";
    document.body.classList.toggle("has-scrolled", scrollY > 420);
  };
  addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  // Only hide hero content after confirming that the animation library is available.
  const canAnimate = !reduceMotion && window.gsap && window.ScrollTrigger;
  if (canAnimate) {
    gsap.registerPlugin(ScrollTrigger);
    document.body.classList.add("hero-ready");

    const hero = gsap.timeline({ defaults: { ease: "power3.out" } });
    hero
      .fromTo(".hero-eyebrow", { autoAlpha: 0, y: 18 }, {
        autoAlpha: 1, y: 0, duration: 0.55
      }, 0.05)
      .fromTo(".name-line > span", { yPercent: 115 }, {
        yPercent: 0, duration: 1.05, stagger: 0.14, ease: "power4.out"
      }, 0.12)
      .fromTo(".portrait", { clipPath: "inset(0 0 100% 0)" }, {
        clipPath: "inset(0 0 0% 0)", duration: 1.15, ease: "power4.inOut"
      }, 0.32)
      .fromTo(".portrait-window img", { scale: 1.07 }, {
        scale: 1, duration: 1.35, ease: "power3.out"
      }, 0.32)
      .fromTo(".hero-intro, .hero-links, .hero-footnote",
        { autoAlpha: 0, y: 18 }, {
          autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.12
        }, 0.58);

    const revealSelectors = [
      ".about-section .section-kicker",
      ".about-layout > *",
      ".about-footer > *",
      ".section-heading > *",
      ".project-feature > *",
      ".project-card",
      ".github-strip > *",
      ".stack-section .section-kicker",
      ".stack-layout > *",
      ".stack-groups > div",
      ".stack-footnote",
      ".journey-section .section-kicker",
      ".journey-layout > *",
      ".timeline article",
      ".contact-section .section-kicker",
      ".contact-section h2",
      ".contact-bottom > *",
      ".footer > *"
    ];

    revealSelectors.forEach(selector => {
      $(selector).forEach((element, index) => {
        gsap.fromTo(element, { autoAlpha: 0, y: 24 }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.75,
          delay: Math.min(index, 3) * 0.05,
          ease: "power3.out",
          scrollTrigger: {
            trigger: element,
            start: "top 88%",
            once: true
          }
        });
      });
    });

    ScrollTrigger.refresh();
  } else {
    document.body.classList.add("motion-disabled");
  }

  if (nav && "IntersectionObserver" in window) {
    const sections = $("nav a[href^='#']", nav)
      .map(link => ({ link, section: document.querySelector(link.getAttribute("href")) }))
      .filter(item => item.section);

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          sections.forEach(item =>
            item.link.toggleAttribute("aria-current", item.section === entry.target)
          );
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });

    sections.forEach(item => observer.observe(item.section));
  }
})();