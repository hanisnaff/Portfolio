(() => {
  const $ = (s, root=document) => [...root.querySelectorAll(s)];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const menu = document.querySelector(".menu");
  const nav = document.querySelector(".site-header nav");
  if (menu && nav) {
    menu.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menu.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    $("a", nav).forEach(a => a.addEventListener("click", () => {
      nav.classList.remove("open");
      menu.setAttribute("aria-expanded", "false");
      menu.setAttribute("aria-label", "Open menu");
    }));
  }

  const progress = document.createElement("div");
  progress.className = "reading-progress";
  progress.innerHTML = "<span></span>";
  document.body.append(progress);
  const progressBar = progress.firstElementChild;
  const back = document.createElement("button");
  back.className = "back-top";
  back.type = "button";
  back.setAttribute("aria-label", "Back to top");
  back.textContent = "↑";
  back.addEventListener("click", () => window.scrollTo({top:0,behavior:reduce?"auto":"smooth"}));
  document.body.append(back);

  let scheduled = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progressBar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    document.body.classList.toggle("has-scrolled", scrollY > 420);
    scheduled = false;
  };
  addEventListener("scroll", () => {
    if (!scheduled) { requestAnimationFrame(update); scheduled = true; }
  }, {passive:true});
  update();

  const gsapReady = !reduce && window.gsap && window.ScrollTrigger;
  if (gsapReady) {
    gsap.registerPlugin(ScrollTrigger);
    document.body.classList.add("hero-ready");
    const intro = gsap.timeline({defaults:{ease:"power3.out"}});
    intro.to(".hero-eyebrow",{opacity:1,y:0,duration:.55},.15)
      .fromTo(".name-line > span",{yPercent:110},{yPercent:0,duration:1.05,stagger:.14,ease:"power4.out"},.22)
      .to(".portrait",{clipPath:"inset(0 0 0% 0)",duration:1.15,ease:"power4.inOut"},.42)
      .to(".portrait-window img",{scale:1,duration:1.5,ease:"power3.out"},.42)
      .to(".hero-intro, .hero-links, .hero-footnote",{opacity:1,y:0,duration:.65,stagger:.12},.75);

    const revealGroups = [
      ".about-section .section-kicker > *",
      ".about-layout > *",
      ".about-footer > *",
      ".section-heading > *",
      ".project-feature .project-art",
      ".project-feature .project-info > *",
      ".project-card",
      ".github-strip > *",
      ".stack-section .section-kicker > *",
      ".stack-layout > *",
      ".stack-groups > div",
      ".stack-footnote",
      ".journey-section .section-kicker > *",
      ".journey-layout > *",
      ".timeline article",
      ".contact-section .section-kicker > *",
      ".contact-section h2",
      ".contact-bottom > *",
      ".footer > *"
    ];
    revealGroups.forEach(selector => {
      $(selector).forEach((el, index) => {
        gsap.fromTo(el,{autoAlpha:0,y:28},{autoAlpha:1,y:0,duration:.78,delay:Math.min(index,4)*.07,ease:"power3.out",
          scrollTrigger:{trigger:el,start:"top 88%",once:true}});
      });
    });

    // Fine movement in the project artwork, never hijacking native scrolling.
    if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
      $(".project-art").forEach(card => {
        const art = card.querySelector(".art-browser");
        if (!art) return;
        card.addEventListener("pointermove", e => {
          const r=card.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
          gsap.to(art,{x:x*5,y:y*5,duration:.35,ease:"power2.out",overwrite:true});
        });
        card.addEventListener("pointerleave",()=>gsap.to(art,{x:0,y:0,duration:.5,ease:"power3.out"}));
      });
    }
    ScrollTrigger.refresh();
  } else {
    // Static-first fallback: content is fully visible if motion is unavailable or reduced.
    document.body.classList.add("motion-disabled");
  }

  if (nav && "IntersectionObserver" in window) {
    const sections = $("nav a[href^='#']", document.querySelector(".site-header"))
      .map(link => ({link,section:document.querySelector(link.getAttribute("href"))}))
      .filter(x=>x.section);
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      sections.forEach(({link,section}) => {
        if(section===entry.target) link.setAttribute("aria-current","location");
        else link.removeAttribute("aria-current");
      });
    }),{rootMargin:"-30% 0px -60% 0px"});
    sections.forEach(x=>observer.observe(x.section));
  }
})();