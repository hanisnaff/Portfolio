(() => {
  const menu = document.querySelector(".menu");
  const nav = document.querySelector(".site-header nav");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile navigation
  if (menu && nav) {
    menu.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menu.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open");
      menu.setAttribute("aria-expanded", "false");
      menu.setAttribute("aria-label", "Open menu");
    }));
  }

  // Scroll progress and back-to-top
  const progress = document.createElement("div");
  progress.className = "reading-progress";
  progress.setAttribute("aria-hidden", "true");
  progress.innerHTML = "<span></span>";
  document.body.append(progress);
  const progressBar = progress.firstElementChild;

  const topButton = document.createElement("button");
  topButton.className = "back-to-top";
  topButton.type = "button";
  topButton.setAttribute("aria-label", "Back to top");
  topButton.innerHTML = "↑";
  topButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });
  document.body.append(topButton);

  let ticking = false;
  const updateScrollUI = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const amount = max > 0 ? window.scrollY / max : 0;
    progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, amount))})`;
    document.body.classList.toggle("has-scrolled", window.scrollY > 420);
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollUI);
      ticking = true;
    }
  }, { passive: true });
  updateScrollUI();

  // Reveal content across every section, not only selected lower-page elements.
  const revealSelector = [
    ".hero-topline", ".hero-copy > *", ".portrait-frame", ".hero-bottom > *",
    ".band-index", ".band-content > *", ".band-foot > *",
    ".section-top > *", ".feature-project > *", ".feature-details > *",
    ".project-card", ".card-details > *", ".all-projects > *",
    ".skills-heading > *", ".skills-list > *", ".skills-note",
    ".journey-title > *", ".timeline article > *",
    ".contact-top > *", ".contact-section > h2", ".contact-bottom > *",
    ".footer > *"
  ].join(", ");

  const revealTargets = [...document.querySelectorAll(revealSelector)];
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach(element => element.classList.add("is-visible"));
  } else {
    revealTargets.forEach((element, index) => {
      element.classList.add("reveal");
      const siblings = [...element.parentElement.children].filter(child => child.matches(revealSelector));
      const siblingIndex = siblings.indexOf(element);
      element.style.setProperty("--reveal-delay", `${Math.min(siblingIndex, 4) * 65}ms`);
    });

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.01,
      rootMargin: "0px 0px -8% 0px"
    });

    revealTargets.forEach(element => revealObserver.observe(element));
  }

  // Highlight the section currently in view
  if (nav && "IntersectionObserver" in window) {
    const sections = [...nav.querySelectorAll('a[href^="#"]')]
      .map(link => ({ link, section: document.querySelector(link.getAttribute("href")) }))
      .filter(item => item.section);

    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        sections.forEach(({ link, section }) => {
          if (section === entry.target) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-28% 0px -62% 0px" });

    sections.forEach(({ section }) => sectionObserver.observe(section));
  }

  // Copy email without leaving the page
  const emailLink = document.querySelector('.social-links a[href^="mailto:"]');
  if (emailLink && navigator.clipboard) {
    const copyButton = document.createElement("button");
    copyButton.className = "copy-email";
    copyButton.type = "button";
    copyButton.textContent = "COPY EMAIL";
    copyButton.addEventListener("click", async () => {
      const address = emailLink.getAttribute("href").replace(/^mailto:/, "").split("?")[0];
      try {
        await navigator.clipboard.writeText(address);
        copyButton.textContent = "COPIED";
        window.setTimeout(() => { copyButton.textContent = "COPY EMAIL"; }, 1800);
      } catch {
        copyButton.textContent = "COPY UNAVAILABLE";
        window.setTimeout(() => { copyButton.textContent = "COPY EMAIL"; }, 1800);
      }
    });
    emailLink.insertAdjacentElement("afterend", copyButton);
  }
})();